from fastapi.testclient import TestClient


def test_holdings_cannot_be_created_directly(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    # Holdings only come from buy orders, which charge the user's cash.
    response = client.post(
        "/portfolio/",
        json={
            "symbol": "BTC",
            "name": "Bitcoin",
            "price": 1,
            "quantity": 1000,
            "change24hPct": 0,
        },
        headers=auth_headers,
    )

    assert response.status_code == 405
    assert client.get("/portfolio/", headers=auth_headers).json() == []
