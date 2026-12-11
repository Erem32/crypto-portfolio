from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
from threading import Barrier

from fastapi.testclient import TestClient

from app.main import app

PARALLEL_ORDERS = 8


def fire_together(path: str, body: dict, headers: dict[str, str]) -> list[int]:
    """Send the same order from several threads at the same moment."""
    barrier = Barrier(PARALLEL_ORDERS)

    def send(_: int) -> int:
        with TestClient(app) as client:
            barrier.wait()
            return client.post(path, json=body, headers=headers).status_code

    with ThreadPoolExecutor(PARALLEL_ORDERS) as pool:
        return list(pool.map(send, range(PARALLEL_ORDERS)))


def test_parallel_buys_cannot_overspend(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    # $10,000 cash buys at most three 1-ETH orders at $3,000.
    statuses = fire_together(
        "/orders/buy", {"symbol": "ETH", "quantity": "1"}, auth_headers
    )

    me = client.get("/auth/me", headers=auth_headers).json()
    rows = client.get("/portfolio/", headers=auth_headers).json()
    assert statuses.count(200) == 3
    assert Decimal(str(me["cash_usd"])) == Decimal("1000")
    assert Decimal(str(rows[0]["quantity"])) == Decimal("3")


def test_parallel_sells_cannot_oversell(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    client.post(
        "/orders/buy", json={"symbol": "ETH", "quantity": "2"}, headers=auth_headers
    )

    statuses = fire_together(
        "/orders/sell", {"symbol": "ETH", "quantity": "1"}, auth_headers
    )

    me = client.get("/auth/me", headers=auth_headers).json()
    assert statuses.count(200) == 2
    assert client.get("/portfolio/", headers=auth_headers).json() == []
    assert Decimal(str(me["cash_usd"])) == Decimal("10000")
