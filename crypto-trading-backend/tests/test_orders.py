from decimal import Decimal

from fastapi.testclient import TestClient


def cash(client: TestClient, headers: dict[str, str]) -> Decimal:
    return Decimal(str(client.get("/auth/me", headers=headers).json()["cash_usd"]))


def holdings(client: TestClient, headers: dict[str, str]) -> dict[str, Decimal]:
    rows = client.get("/portfolio/", headers=headers).json()
    return {row["symbol"]: Decimal(str(row["quantity"])) for row in rows}


def test_buy_moves_cash_into_a_holding(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    response = client.post(
        "/orders/buy", json={"symbol": "ETH", "quantity": "0.5"}, headers=auth_headers
    )

    assert response.status_code == 200
    assert cash(client, auth_headers) == Decimal("8500")
    assert holdings(client, auth_headers) == {"ETH": Decimal("0.5")}


def test_small_quantities_add_up_exactly(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    # With floats, 0.1 + 0.1 + 0.1 is 0.30000000000000004, so the holding
    # drifts and money disappears into rounding.
    for _ in range(3):
        client.post(
            "/orders/buy",
            json={"symbol": "DOGE", "quantity": "0.1"},
            headers=auth_headers,
        )

    assert holdings(client, auth_headers) == {"DOGE": Decimal("0.3")}

    response = client.post(
        "/orders/sell",
        json={"symbol": "DOGE", "quantity": "0.3"},
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert holdings(client, auth_headers) == {}
    assert cash(client, auth_headers) == Decimal("10000")


def test_buy_rejects_more_than_the_cash_balance(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    response = client.post(
        "/orders/buy", json={"symbol": "BTC", "quantity": "1"}, headers=auth_headers
    )

    assert response.status_code == 400
    assert cash(client, auth_headers) == Decimal("10000")


def test_sell_rejects_more_than_the_holding(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    client.post(
        "/orders/buy", json={"symbol": "ETH", "quantity": "1"}, headers=auth_headers
    )

    response = client.post(
        "/orders/sell", json={"symbol": "ETH", "quantity": "2"}, headers=auth_headers
    )

    assert response.status_code == 400
    assert holdings(client, auth_headers) == {"ETH": Decimal("1")}


def test_orders_reject_non_positive_quantities(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    for quantity in ("0", "-1"):
        response = client.post(
            "/orders/buy",
            json={"symbol": "ETH", "quantity": quantity},
            headers=auth_headers,
        )
        assert response.status_code in (400, 422)


def test_history_lists_trades_newest_first(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    client.post(
        "/orders/buy", json={"symbol": "ETH", "quantity": "1"}, headers=auth_headers
    )
    client.post(
        "/orders/sell", json={"symbol": "ETH", "quantity": "1"}, headers=auth_headers
    )

    rows = client.get("/orders/history", headers=auth_headers).json()["items"]

    assert [row["side"] for row in rows] == ["SELL", "BUY"]


def test_symbols_are_matched_the_same_way_for_buy_and_sell(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    buy = client.post(
        "/orders/buy", json={"symbol": " eth ", "quantity": "1"}, headers=auth_headers
    )
    sell = client.post(
        "/orders/sell", json={"symbol": "Eth", "quantity": "1"}, headers=auth_headers
    )

    assert buy.status_code == 200
    assert sell.status_code == 200
    assert buy.json()["symbol"] == sell.json()["symbol"] == "ETH"


def test_tiny_orders_are_never_free(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    # Each one is worth $0.004, which would round to nothing.
    for _ in range(5):
        client.post(
            "/orders/buy",
            json={"symbol": "BTC", "quantity": "0.00000008"},
            headers=auth_headers,
        )

    assert cash(client, auth_headers) == Decimal("9999.95")


def test_splitting_a_sale_never_pays_more(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    client.post(
        "/orders/buy", json={"symbol": "DOGE", "quantity": "1"}, headers=auth_headers
    )
    # Each part is worth $0.006. Rounded to the nearest cent, it would pay $0.01.
    for _ in range(5):
        response = client.post(
            "/orders/sell",
            json={"symbol": "DOGE", "quantity": "0.06"},
            headers=auth_headers,
        )
        assert response.status_code == 200

    assert cash(client, auth_headers) == Decimal("9999.90")
