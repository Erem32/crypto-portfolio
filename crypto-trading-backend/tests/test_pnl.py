from decimal import Decimal

from fastapi.testclient import TestClient

from app import schemas


def set_price(coins: list[schemas.MarketCoin], symbol: str, price: str) -> None:
    for i, coin in enumerate(coins):
        if coin.symbol == symbol:
            coins[i] = coin.model_copy(update={"priceUSD": Decimal(price)})


def buy(client: TestClient, headers: dict[str, str], symbol: str, qty: str) -> None:
    response = client.post(
        "/orders/buy", json={"symbol": symbol, "quantity": qty}, headers=headers
    )
    assert response.status_code == 200


def test_holding_tracks_average_cost_and_unrealised_pnl(
    client: TestClient,
    auth_headers: dict[str, str],
    fake_market: list[schemas.MarketCoin],
) -> None:
    buy(client, auth_headers, "ETH", "1")  # at $3,000
    set_price(fake_market, "ETH", "3300")
    buy(client, auth_headers, "ETH", "1")  # at $3,300

    [eth] = client.get("/portfolio/", headers=auth_headers).json()

    assert eth["quantity"] == 2
    assert eth["avg_cost_usd"] == 3150
    assert eth["price"] == 3300
    assert eth["market_value_usd"] == 6600
    assert eth["cost_basis_usd"] == 6300
    assert eth["unrealized_pnl_usd"] == 300
    assert eth["unrealized_pnl_pct"] == 4.76


def test_selling_keeps_the_average_cost(
    client: TestClient,
    auth_headers: dict[str, str],
    fake_market: list[schemas.MarketCoin],
) -> None:
    buy(client, auth_headers, "ETH", "2")  # at $3,000
    set_price(fake_market, "ETH", "2500")
    client.post(
        "/orders/sell", json={"symbol": "ETH", "quantity": "1"}, headers=auth_headers
    )

    [eth] = client.get("/portfolio/", headers=auth_headers).json()

    assert eth["avg_cost_usd"] == 3000
    assert eth["unrealized_pnl_usd"] == -500


def test_summary_is_calculated_on_the_server(
    client: TestClient,
    auth_headers: dict[str, str],
    fake_market: list[schemas.MarketCoin],
) -> None:
    buy(client, auth_headers, "ETH", "1")  # $3,000; ETH is down 2% over 24h
    set_price(fake_market, "ETH", "3300")

    summary = client.get("/portfolio/summary", headers=auth_headers).json()

    assert summary == {
        "cash_usd": 7000,
        "holdings_value_usd": 3300,
        "net_worth_usd": 10300,
        "cost_basis_usd": 3000,
        "unrealized_pnl_usd": 300,
        "unrealized_pnl_pct": 10.0,
        # 24h ago ETH was 3300 / 0.98 = 3367.35, so the holding lost 67.35.
        "change_24h_usd": -67.35,
        "change_24h_pct": -2.0,
    }


def test_empty_portfolio_summary(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    summary = client.get("/portfolio/summary", headers=auth_headers).json()

    assert summary["net_worth_usd"] == 10000
    assert summary["unrealized_pnl_pct"] is None
    assert summary["change_24h_pct"] is None
