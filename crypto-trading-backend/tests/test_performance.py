import datetime as dt
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient

from app import schemas


def test_snapshot_value_cannot_be_sent_by_the_client(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    response = client.post(
        "/portfolio/performance/snapshot",
        json={"net_worth_usd": 1_000_000},
        headers=auth_headers,
    )

    assert response.status_code == 404


def test_history_records_todays_net_worth_from_live_prices(
    client: TestClient,
    auth_headers: dict[str, str],
    fake_market: list[schemas.MarketCoin],
) -> None:
    client.post(
        "/orders/buy", json={"symbol": "ETH", "quantity": "1"}, headers=auth_headers
    )
    # ETH rises from $3,000 to $3,500 after the purchase.
    fake_market[1] = fake_market[1].model_copy(update={"priceUSD": Decimal("3500")})

    rows = client.get("/portfolio/performance", headers=auth_headers).json()

    assert rows == [{"date": dt.date.today().isoformat(), "net_worth_usd": 10_500}]


def test_repeated_visits_keep_one_snapshot_per_day(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    for _ in range(3):
        rows = client.get("/portfolio/performance", headers=auth_headers).json()

    assert len(rows) == 1


def test_history_still_loads_when_market_data_is_down(
    client: TestClient,
    auth_headers: dict[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from fastapi import HTTPException

    from app.routers import portfolio

    def market_down() -> list[schemas.MarketCoin]:
        raise HTTPException(status_code=502, detail="Failed to fetch market data")

    monkeypatch.setattr(portfolio, "get_market_data", market_down)

    response = client.get("/portfolio/performance", headers=auth_headers)

    assert response.status_code == 200
    assert response.json() == []
