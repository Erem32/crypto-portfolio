import pytest
from fastapi.testclient import TestClient

from app import schemas
from app.routers import market

FAKE_COINS = [
    schemas.MarketCoin(symbol="BTC", name="Bitcoin", priceUSD=50_000, change24hPct=1.5),
    schemas.MarketCoin(symbol="ETH", name="Ethereum", priceUSD=3_000, change24hPct=-2),
]


@pytest.fixture(autouse=True)
def fake_coingecko(monkeypatch: pytest.MonkeyPatch) -> None:
    # Tests never call the real CoinGecko API, and the cache starts empty.
    monkeypatch.setattr(market, "fetch_from_coingecko", lambda: FAKE_COINS)
    monkeypatch.setattr(market, "_cached_data", None)
    monkeypatch.setattr(market, "_cached_at", None)


def test_market_lists_coins_from_market_data(client: TestClient) -> None:
    response = client.get("/market/")

    assert response.status_code == 200
    assert [coin["symbol"] for coin in response.json()] == ["BTC", "ETH"]
    assert response.json()[0]["priceUSD"] == 50_000
