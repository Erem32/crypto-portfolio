import datetime as dt
import json
import time
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
from typing import Any

import pytest
import requests
from fastapi.testclient import TestClient

from app import schemas
from app.routers import market

# conftest replaces market.fetch_from_coingecko for every test, so keep a
# reference to the real one to test how it parses CoinGecko's response.
real_fetch_from_coingecko = market.fetch_from_coingecko


class FakeResponse:
    def __init__(self, payload: Any) -> None:
        self.text = json.dumps(payload)

    def raise_for_status(self) -> None:
        pass

    def json(self, **kwargs: Any) -> Any:
        return json.loads(self.text, **kwargs)


def test_market_lists_coins_from_market_data(client: TestClient) -> None:
    response = client.get("/market/")

    assert response.status_code == 200
    assert [coin["symbol"] for coin in response.json()] == ["BTC", "ETH", "DOGE"]
    assert response.json()[0]["priceUSD"] == 50_000


def test_fetch_reads_coin_stats_as_decimals(monkeypatch: pytest.MonkeyPatch) -> None:
    payload = [
        {
            "id": "bitcoin",
            "symbol": "btc",
            "name": "Bitcoin",
            "image": "https://example.com/btc.png",
            "current_price": 50000.5,
            "price_change_percentage_24h": 1.25,
            "market_cap": 990000000000,
            "total_volume": 31000000000.75,
            "high_24h": 51000.1,
            "low_24h": 49000.2,
            "circulating_supply": 19800000.0,
            "ath": 73750.07,
            "last_updated": "2026-12-23T20:15:30.123Z",
        },
        {
            "id": "ethereum",
            "symbol": "eth",
            "name": "Ethereum",
            "current_price": 3000,
            "price_change_percentage_24h": None,
            "market_cap": None,
            "total_volume": None,
            "high_24h": None,
            "low_24h": None,
            "circulating_supply": None,
            "ath": None,
        },
    ]
    monkeypatch.setattr(
        market.requests, "get", lambda *args, **kwargs: FakeResponse(payload)
    )

    btc, eth = real_fetch_from_coingecko()

    assert btc.marketCapUSD == Decimal("990000000000")
    assert btc.volume24hUSD == Decimal("31000000000.75")
    assert btc.high24hUSD == Decimal("51000.1")
    assert btc.low24hUSD == Decimal("49000.2")
    assert btc.circulatingSupply == Decimal("19800000.0")
    assert btc.athUSD == Decimal("73750.07")
    assert btc.updatedAt == dt.datetime(2026, 12, 23, 20, 15, 30, 123000, dt.UTC)
    assert eth.marketCapUSD is None
    assert eth.athUSD is None
    assert eth.updatedAt is None


@pytest.mark.parametrize(
    ("key", "headers"), [("", {}), ("my-key", {"x-cg-demo-api-key": "my-key"})]
)
def test_the_api_key_is_sent_if_there_is_one(
    monkeypatch: pytest.MonkeyPatch, key: str, headers: dict[str, str]
) -> None:
    fake = FakeCoinGecko(payload=[])
    monkeypatch.setattr(market.requests, "get", fake)
    monkeypatch.setattr(market, "COINGECKO_API_KEY", key)

    real_fetch_from_coingecko()

    assert fake.calls[0]["headers"] == headers


def refuse() -> list[schemas.MarketCoin]:
    raise market.HTTPException(status_code=502, detail="Failed to fetch market data")


@pytest.fixture
def restart(monkeypatch: pytest.MonkeyPatch) -> Callable[[], None]:
    """Forget everything that is only in memory, as a new process would."""

    def forget() -> None:
        for name in ("_cached_data", "_asked_at", "_saved_at"):
            monkeypatch.setattr(market, name, None)

    return forget


def test_saved_prices_are_used_after_a_restart(
    client: TestClient,
    fake_market: list[schemas.MarketCoin],
    monkeypatch: pytest.MonkeyPatch,
    restart: Callable[[], None],
) -> None:
    exact = schemas.MarketCoin(
        symbol="SOL",
        name="Solana",
        priceUSD=Decimal("0.1234567890123"),
        change24hPct=Decimal("-0.5"),
        sparkline=[1.5, 2.0],
        updatedAt=dt.datetime(2026, 12, 23, 20, 15, tzinfo=dt.UTC),
    )
    fake_market.append(exact)
    before = market.get_market_data()

    restart()
    monkeypatch.setattr(market, "fetch_from_coingecko", refuse)

    assert market.get_market_data() == before
    assert market.get_market_data()[-1] == exact
    # The whole demo works from them: an account, its coins and an order.
    demo = client.post("/auth/demo").json()
    headers = {"Authorization": f"Bearer {demo['access_token']}"}
    order = {"symbol": "ETH", "quantity": "0.1"}
    assert client.post("/orders/buy", json=order, headers=headers).status_code == 200


def test_market_is_502_when_there_never_were_any_prices(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(market, "fetch_from_coingecko", refuse)

    assert client.get("/market/").status_code == 502


def test_a_refused_request_is_not_repeated_at_once(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    now = 1_000_000.0
    calls = []
    good = market.fetch_from_coingecko

    def ask() -> list[schemas.MarketCoin]:
        calls.append(now)
        return good() if len(calls) == 1 else refuse()

    monkeypatch.setattr(market.time, "time", lambda: now)
    monkeypatch.setattr(market, "fetch_from_coingecko", ask)
    first = market.get_market_data()

    now += market.CACHE_TTL_SECONDS + 1
    assert market.get_market_data() == first
    assert market.get_market_data() == first
    assert len(calls) == 2


def test_requests_at_the_same_time_ask_coingecko_once(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls = []
    good = market.fetch_from_coingecko

    def slow() -> list[schemas.MarketCoin]:
        calls.append(1)
        time.sleep(0.2)
        return good()

    monkeypatch.setattr(market, "fetch_from_coingecko", slow)
    with ThreadPoolExecutor(6) as pool:
        answers = list(pool.map(lambda _: market.get_market_data(), range(6)))

    assert len(calls) == 1
    assert all(answer == answers[0] for answer in answers)


def test_the_saved_prices_are_renewed_every_few_minutes(
    fake_market: list[schemas.MarketCoin], monkeypatch: pytest.MonkeyPatch
) -> None:
    now = 1_000_000.0
    monkeypatch.setattr(market.time, "time", lambda: now)

    def saved_price_after(seconds: float, price: str) -> Decimal:
        nonlocal now
        now += seconds
        fake_market[0] = fake_market[0].model_copy(update={"priceUSD": Decimal(price)})
        market.get_market_data()
        saved = market.market_store.load()
        assert saved is not None
        return saved[0].priceUSD

    assert saved_price_after(0, "100") == 100
    assert saved_price_after(60, "200") == 100
    assert saved_price_after(market.SAVE_EVERY_SECONDS, "300") == 300


def test_fetch_raises_502_when_coingecko_fails(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def fail(*args: Any, **kwargs: Any) -> None:
        raise requests.ConnectionError("down")

    monkeypatch.setattr(market.requests, "get", fail)

    with pytest.raises(market.HTTPException) as exc_info:
        real_fetch_from_coingecko()

    assert exc_info.value.status_code == 502


def test_single_coin_returns_market_entry(client: TestClient) -> None:
    response = client.get("/market/ETH")

    assert response.status_code == 200
    assert response.json()["symbol"] == "ETH"
    assert response.json()["priceUSD"] == 3000


def test_single_coin_ignores_symbol_case(client: TestClient) -> None:
    response = client.get("/market/btc")

    assert response.status_code == 200
    assert response.json()["symbol"] == "BTC"


def test_single_coin_unknown_symbol_is_404(client: TestClient) -> None:
    assert client.get("/market/NOPE").status_code == 404


CHART_PAYLOAD = {
    "prices": [[1765497600000, 50000.12], [1765501200000, 50250.5]],
    "market_caps": [],
    "total_volumes": [],
}


class FakeCoinGecko:
    """Stands in for requests.get and records each call."""

    def __init__(self, payload: Any = CHART_PAYLOAD) -> None:
        self.payload = payload
        self.calls: list[dict[str, Any]] = []
        self.fail = False

    def __call__(self, url: str, **kwargs: Any) -> FakeResponse:
        self.calls.append({"url": url, **kwargs})
        if self.fail:
            raise requests.ConnectionError("down")
        return FakeResponse(self.payload)


@pytest.fixture
def coingecko(monkeypatch: pytest.MonkeyPatch) -> FakeCoinGecko:
    fake = FakeCoinGecko()
    monkeypatch.setattr(market.requests, "get", fake)
    return fake


@pytest.mark.parametrize(
    ("chart_range", "days"), [("1d", "1"), ("7d", "7"), ("30d", "30"), ("1y", "365")]
)
def test_chart_maps_range_to_coingecko_days(
    client: TestClient, coingecko: FakeCoinGecko, chart_range: str, days: str
) -> None:
    response = client.get(f"/market/btc/chart?range={chart_range}")

    assert response.status_code == 200
    (call,) = coingecko.calls
    assert call["url"].endswith("/coins/bitcoin/market_chart")
    assert call["params"] == {"vs_currency": "usd", "days": days}


def test_chart_returns_timestamps_and_prices(
    client: TestClient, coingecko: FakeCoinGecko
) -> None:
    response = client.get("/market/BTC/chart?range=7d")

    assert response.json() == [
        {"t": 1765497600000, "price": 50000.12},
        {"t": 1765501200000, "price": 50250.5},
    ]


def test_chart_prices_are_decimals(coingecko: FakeCoinGecko) -> None:
    points = market.get_chart_data("bitcoin", "7d")

    assert points[0].price == Decimal("50000.12")


def test_chart_is_served_from_cache(
    client: TestClient, coingecko: FakeCoinGecko
) -> None:
    client.get("/market/BTC/chart?range=1d")
    client.get("/market/btc/chart?range=1d")

    assert len(coingecko.calls) == 1


def test_chart_cache_is_kept_per_range(
    client: TestClient, coingecko: FakeCoinGecko
) -> None:
    client.get("/market/BTC/chart?range=1d")
    client.get("/market/BTC/chart?range=30d")

    assert len(coingecko.calls) == 2


def test_chart_refetches_after_cache_expires(
    client: TestClient, coingecko: FakeCoinGecko, monkeypatch: pytest.MonkeyPatch
) -> None:
    now = 1_000_000.0
    monkeypatch.setattr(market.time, "time", lambda: now)
    client.get("/market/BTC/chart?range=1d")

    now += market.CHART_TTL_SECONDS["1d"] + 1
    client.get("/market/BTC/chart?range=1d")

    assert len(coingecko.calls) == 2


def test_chart_serves_stale_data_when_coingecko_fails(
    client: TestClient, coingecko: FakeCoinGecko, monkeypatch: pytest.MonkeyPatch
) -> None:
    now = 1_000_000.0
    monkeypatch.setattr(market.time, "time", lambda: now)
    client.get("/market/BTC/chart?range=1d")

    now += market.CHART_TTL_SECONDS["1d"] + 1
    coingecko.fail = True
    response = client.get("/market/BTC/chart?range=1d")

    assert response.status_code == 200
    assert len(response.json()) == 2
    assert len(coingecko.calls) == 2

    # The failed refresh is not retried until the TTL passes again.
    client.get("/market/BTC/chart?range=1d")
    assert len(coingecko.calls) == 2


def test_chart_is_502_when_coingecko_fails_and_nothing_is_cached(
    client: TestClient, coingecko: FakeCoinGecko
) -> None:
    coingecko.fail = True

    assert client.get("/market/BTC/chart?range=7d").status_code == 502


def test_chart_rejects_unknown_range(
    client: TestClient, coingecko: FakeCoinGecko
) -> None:
    response = client.get("/market/BTC/chart?range=5y")

    assert response.status_code == 422
    assert coingecko.calls == []


def test_chart_unknown_symbol_is_404(
    client: TestClient, coingecko: FakeCoinGecko
) -> None:
    assert client.get("/market/NOPE/chart?range=7d").status_code == 404
    assert coingecko.calls == []
