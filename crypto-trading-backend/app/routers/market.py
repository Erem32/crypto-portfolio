import logging
import time
from decimal import Decimal
from threading import Lock
from typing import Any, Literal

import requests
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import schemas
from ..config import COINGECKO_API_KEY
from ..db import get_db
from ..services import market_store

router = APIRouter(prefix="/market", tags=["market"])

logger = logging.getLogger(__name__)

COINGECKO_URL = "https://api.coingecko.com/api/v3"

CACHE_TTL_SECONDS = 30
# The copy in the database is for restarts, so it doesn't need every price.
SAVE_EVERY_SECONDS = 300
_cached_data: list[schemas.MarketCoin] | None = None
# When CoinGecko was last asked, also if it refused, and when prices were saved.
_asked_at: float | None = None
_saved_at: float | None = None
# One page asks for prices several times at once. Only one of them goes out.
_refresh_lock = Lock()

# Price charts change slowly except for the 1-day view, and the free
# CoinGecko API is rate limited, so each (coin, range) is cached separately.
ChartRange = Literal["1d", "7d", "30d", "1y"]
CHART_DAYS: dict[str, str] = {"1d": "1", "7d": "7", "30d": "30", "1y": "365"}
CHART_TTL_SECONDS: dict[str, int] = {"1d": 60, "7d": 600, "30d": 600, "1y": 600}
_chart_cache: dict[tuple[str, str], tuple[float, list[schemas.ChartPoint]]] = {}


SUPPORTED_COINS = [
    {"id": "bitcoin", "symbol": "BTC", "name": "Bitcoin"},
    {"id": "ethereum", "symbol": "ETH", "name": "Ethereum"},
    {"id": "tether", "symbol": "USDT", "name": "Tether"},
    {"id": "binancecoin", "symbol": "BNB", "name": "BNB"},
    {"id": "solana", "symbol": "SOL", "name": "Solana"},
    {"id": "ripple", "symbol": "XRP", "name": "XRP"},
    {"id": "cardano", "symbol": "ADA", "name": "Cardano"},
    {"id": "dogecoin", "symbol": "DOGE", "name": "Dogecoin"},
    {"id": "tron", "symbol": "TRX", "name": "TRON"},
    {"id": "polkadot", "symbol": "DOT", "name": "Polkadot"},
    {"id": "avalanche-2", "symbol": "AVAX", "name": "Avalanche"},
    {"id": "chainlink", "symbol": "LINK", "name": "Chainlink"},
    {"id": "polygon", "symbol": "MATIC", "name": "Polygon"},
    {"id": "litecoin", "symbol": "LTC", "name": "Litecoin"},
    {"id": "uniswap", "symbol": "UNI", "name": "Uniswap"},
]


def _optional_decimal(value: object) -> Decimal | None:
    """CoinGecko sends whole numbers as ints and missing stats as null."""
    if value is None:
        return None
    return Decimal(str(value))


def _ask_coingecko(path: str, params: dict[str, str], problem: str) -> Any:
    headers = {"x-cg-demo-api-key": COINGECKO_API_KEY} if COINGECKO_API_KEY else {}
    try:
        resp = requests.get(
            f"{COINGECKO_URL}{path}", params=params, headers=headers, timeout=10
        )
        resp.raise_for_status()
    except requests.RequestException as exc:
        logger.warning("CoinGecko, %s: %s", path, exc)
        raise HTTPException(status_code=502, detail=problem) from exc
    # Parse prices straight into Decimal so they never pass through float.
    return resp.json(parse_float=Decimal)


def fetch_from_coingecko() -> list[schemas.MarketCoin]:
    ids = ",".join(c["id"] for c in SUPPORTED_COINS)
    meta_by_id = {c["id"]: c for c in SUPPORTED_COINS}

    raw = _ask_coingecko(
        "/coins/markets",
        {
            "vs_currency": "usd",
            "ids": ids,
            "sparkline": "true",
            "price_change_percentage": "24h",
        },
        "Failed to fetch market data",
    )
    coins: list[schemas.MarketCoin] = []

    for item in raw:
        coin_id = item.get("id")
        if coin_id not in meta_by_id:
            continue

        meta = meta_by_id[coin_id]

        symbol = (meta.get("symbol") or item.get("symbol") or "").upper()
        name = meta.get("name") or item.get("name") or symbol

        price = item.get("current_price")
        if price is None:
            price = Decimal(0)

        change_24h = item.get("price_change_percentage_24h")
        if change_24h is None:
            change_24h = Decimal(0)

        sparkline_data = None
        sparkline_obj = item.get("sparkline_in_7d")
        if isinstance(sparkline_obj, dict):
            sparkline_data = sparkline_obj.get("price")

        logo_url = item.get("image")

        coins.append(
            schemas.MarketCoin(
                symbol=symbol,
                name=name,
                priceUSD=Decimal(price),
                change24hPct=Decimal(change_24h),
                sparkline=sparkline_data,
                logoUrl=logo_url,
                marketCapUSD=_optional_decimal(item.get("market_cap")),
                volume24hUSD=_optional_decimal(item.get("total_volume")),
                high24hUSD=_optional_decimal(item.get("high_24h")),
                low24hUSD=_optional_decimal(item.get("low_24h")),
                circulatingSupply=_optional_decimal(item.get("circulating_supply")),
                athUSD=_optional_decimal(item.get("ath")),
                updatedAt=item.get("last_updated"),
            )
        )

    coins.sort(
        key=lambda c: next(
            (i for i, meta in enumerate(SUPPORTED_COINS) if meta["symbol"] == c.symbol),
            999,
        )
    )

    return coins


def get_market_data() -> list[schemas.MarketCoin]:
    """
    Cached accessor used by both the /market endpoint and other routers
    (e.g. orders) to get consistent market data.

    If CoinGecko fails, the last good prices are used: the ones in memory, or
    after a restart the ones in the database.
    """
    if _cached_data is not None and (not _is_due() or _refresh_lock.locked()):
        return _cached_data

    with _refresh_lock:
        # Another request may have done it while this one was waiting.
        if _is_due():
            _refresh()

    if _cached_data is None:
        raise HTTPException(status_code=502, detail="Failed to fetch market data")
    return _cached_data


def _is_due() -> bool:
    return _asked_at is None or time.time() - _asked_at >= CACHE_TTL_SECONDS


def _refresh() -> None:
    global _cached_data, _asked_at, _saved_at

    # Set before asking: a refused request also has to wait for the next try.
    _asked_at = time.time()
    try:
        _cached_data = fetch_from_coingecko()
    except HTTPException:
        if _cached_data is None:
            _cached_data = market_store.load()
        return

    if _saved_at is None or _asked_at - _saved_at >= SAVE_EVERY_SECONDS:
        market_store.save(_cached_data)
        _saved_at = _asked_at


@router.get("/", response_model=list[schemas.MarketCoin])
def get_market_coins(db: Session = Depends(get_db)):
    """
    Public API endpoint used by the frontend.

    Returns the fixed universe of coins with live prices, always the same
    symbols, so every holding in the portfolio has a matching market entry.
    """
    return get_market_data()


def _supported_coin(symbol: str) -> dict[str, str]:
    """Look up a coin we support by symbol, ignoring case, or raise 404."""
    wanted = symbol.strip().upper()
    for coin in SUPPORTED_COINS:
        if coin["symbol"] == wanted:
            return coin
    raise HTTPException(status_code=404, detail="Unsupported coin symbol")


@router.get("/{symbol}", response_model=schemas.MarketCoin)
def get_market_coin(symbol: str):
    """One coin from the cached market data, for the coin detail page."""
    wanted = _supported_coin(symbol)["symbol"]
    for coin in get_market_data():
        if coin.symbol == wanted:
            return coin
    raise HTTPException(status_code=404, detail="Coin missing from market data")


def fetch_chart_from_coingecko(coin_id: str, days: str) -> list[schemas.ChartPoint]:
    raw = _ask_coingecko(
        f"/coins/{coin_id}/market_chart",
        {"vs_currency": "usd", "days": days},
        "Failed to fetch chart data",
    )
    return [
        schemas.ChartPoint(t=int(timestamp), price=Decimal(price))
        for timestamp, price in raw.get("prices", [])
    ]


def get_chart_data(coin_id: str, chart_range: ChartRange) -> list[schemas.ChartPoint]:
    """Cached chart points, with the last good data served if CoinGecko fails."""
    key = (coin_id, chart_range)
    now = time.time()
    cached = _chart_cache.get(key)

    if cached is not None and now - cached[0] < CHART_TTL_SECONDS[chart_range]:
        return cached[1]

    try:
        points = fetch_chart_from_coingecko(coin_id, CHART_DAYS[chart_range])
    except HTTPException:
        if cached is None:
            raise
        # Keep serving the old points, and wait a full TTL before retrying.
        _chart_cache[key] = (now, cached[1])
        return cached[1]

    _chart_cache[key] = (now, points)
    return points


@router.get("/{symbol}/chart", response_model=list[schemas.ChartPoint])
def get_market_chart(symbol: str, chart_range: ChartRange = Query("7d", alias="range")):
    """Price history in USD for one coin, for the detail page chart."""
    coin_id = _supported_coin(symbol)["id"]
    return get_chart_data(coin_id, chart_range)
