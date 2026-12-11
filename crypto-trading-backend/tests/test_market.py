from fastapi.testclient import TestClient


def test_market_lists_coins_from_market_data(client: TestClient) -> None:
    response = client.get("/market/")

    assert response.status_code == 200
    assert [coin["symbol"] for coin in response.json()] == ["BTC", "ETH", "DOGE"]
    assert response.json()[0]["priceUSD"] == 50_000
