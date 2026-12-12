import json
from decimal import Decimal
from typing import Any

import pytest
import requests
from fastapi.testclient import TestClient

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
    assert eth.marketCapUSD is None
    assert eth.athUSD is None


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
