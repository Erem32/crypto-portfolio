import datetime as dt
from collections.abc import Iterator
from decimal import Decimal
from typing import Any

import pytest
from fastapi.testclient import TestClient
from httpx import Response
from sqlalchemy import event, select

from app import models
from app.db import SessionLocal, engine


def user_id(email: str = "trader@example.com") -> int:
    with SessionLocal() as db:
        found = db.scalar(select(models.Users.id).where(models.Users.email == email))
        assert found is not None
        return found


def add_trade(
    owner: int,
    symbol: str,
    side: str,
    when: dt.datetime,
    quantity: str = "1",
    price: str = "100",
) -> None:
    """Insert a trade directly, so tests control its timestamp."""
    with SessionLocal() as db:
        db.add(
            models.Transaction(
                user_id=owner,
                symbol=symbol,
                side=side,
                quantity=Decimal(quantity),
                price_usd=Decimal(price),
                total_value_usd=Decimal(quantity) * Decimal(price),
                created_at=when,
            )
        )
        db.commit()


def at(day: int, hour: int = 12) -> dt.datetime:
    return dt.datetime(2026, 12, day, hour, tzinfo=dt.UTC)


def get_history(
    client: TestClient, headers: dict[str, str], **params: str | int
) -> Response:
    return client.get("/orders/history", params=params, headers=headers)


def test_history_is_paginated_newest_first(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    owner = user_id()
    for day in range(1, 6):
        add_trade(owner, "BTC", "BUY", at(day))

    first = get_history(client, auth_headers, page=1, page_size=2).json()
    last = get_history(client, auth_headers, page=3, page_size=2).json()

    assert first["total"] == 5
    assert [row["created_at"][:10] for row in first["items"]] == [
        "2026-12-05",
        "2026-12-04",
    ]
    assert [row["created_at"][:10] for row in last["items"]] == ["2026-12-01"]


def test_pages_never_repeat_trades_with_the_same_timestamp(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    owner = user_id()
    for _ in range(4):
        add_trade(owner, "ETH", "BUY", at(3))

    ids = []
    for page in (1, 2):
        rows = get_history(client, auth_headers, page=page, page_size=2).json()
        ids += [row["id"] for row in rows["items"]]

    assert sorted(ids) == [1, 2, 3, 4]


def test_page_past_the_end_is_empty(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    add_trade(user_id(), "BTC", "BUY", at(1))

    body = get_history(client, auth_headers, page=5).json()

    assert body["items"] == []
    assert body["total"] == 1


def test_history_filters_by_symbol_and_side(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    owner = user_id()
    add_trade(owner, "BTC", "BUY", at(1))
    add_trade(owner, "BTC", "SELL", at(2))
    add_trade(owner, "ETH", "SELL", at(3))

    by_symbol = get_history(client, auth_headers, symbol=" btc ").json()
    by_side = get_history(client, auth_headers, side="SELL").json()
    both = get_history(client, auth_headers, symbol="btc", side="SELL").json()

    assert {row["symbol"] for row in by_symbol["items"]} == {"BTC"}
    assert by_symbol["total"] == 2
    assert {row["side"] for row in by_side["items"]} == {"SELL"}
    assert both["total"] == 1


def test_date_filters_include_both_whole_days(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    owner = user_id()
    add_trade(owner, "BTC", "BUY", at(1, hour=23))
    add_trade(owner, "BTC", "BUY", at(2, hour=0))
    add_trade(owner, "BTC", "BUY", at(3, hour=23))
    add_trade(owner, "BTC", "BUY", at(4, hour=0))

    body = get_history(
        client, auth_headers, date_from="2026-12-02", date_to="2026-12-03"
    ).json()

    assert [row["created_at"][:13] for row in body["items"]] == [
        "2026-12-03T23",
        "2026-12-02T00",
    ]


def test_reversed_date_range_is_rejected(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    response = get_history(
        client, auth_headers, date_from="2026-12-05", date_to="2026-12-01"
    )

    assert response.status_code == 422


def test_bad_paging_and_side_values_are_rejected(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    assert get_history(client, auth_headers, page=0).status_code == 422
    assert get_history(client, auth_headers, page_size=101).status_code == 422
    assert get_history(client, auth_headers, side="HOLD").status_code == 422


def test_history_never_shows_other_users_trades(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    other = {"email": "other@example.com", "password": "password123"}
    client.post("/auth/register", json=other)
    add_trade(user_id("other@example.com"), "BTC", "BUY", at(1))
    add_trade(user_id(), "ETH", "BUY", at(2))

    body = get_history(client, auth_headers).json()

    assert body["total"] == 1
    assert body["items"][0]["symbol"] == "ETH"


def test_history_requires_login(client: TestClient) -> None:
    # FastAPI's bearer-token check answers 403 when no token is sent.
    assert client.get("/orders/history").status_code == 403


def test_csv_export_has_every_matching_trade(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    owner = user_id()
    for day in range(1, 26):
        add_trade(owner, "BTC", "BUY", at(day), quantity="0.5", price="40000")
    add_trade(owner, "ETH", "SELL", at(26))

    response = client.get(
        "/orders/history.csv", params={"symbol": "BTC"}, headers=auth_headers
    )
    lines = response.text.strip().splitlines()

    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/csv")
    assert "attachment" in response.headers["content-disposition"]
    assert lines[0] == "date,symbol,side,quantity,price_usd,total_value_usd"
    # All 25 BTC trades, not one page of 20, newest first.
    assert len(lines) == 26
    assert lines[1].startswith("2026-12-25")
    assert lines[1].endswith(",BTC,BUY,0.5000000000,40000.0000000000,20000.00")


def test_csv_export_never_includes_other_users_trades(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    other = {"email": "other@example.com", "password": "password123"}
    client.post("/auth/register", json=other)
    add_trade(user_id("other@example.com"), "BTC", "BUY", at(1))

    response = client.get("/orders/history.csv", headers=auth_headers)

    assert response.text.strip().splitlines() == [
        "date,symbol,side,quantity,price_usd,total_value_usd"
    ]


@pytest.fixture
def non_utc_database_session() -> Iterator[None]:
    """Give every database connection a session time zone other than UTC."""

    def set_time_zone(dbapi_connection: Any, *_: Any) -> None:
        with dbapi_connection.cursor() as cursor:
            cursor.execute("SET TIME ZONE 'Europe/Warsaw'")

    event.listen(engine, "checkout", set_time_zone)
    yield
    event.remove(engine, "checkout", set_time_zone)
    engine.dispose()


def test_timestamps_are_utc_whatever_the_database_zone(
    client: TestClient,
    auth_headers: dict[str, str],
    non_utc_database_session: None,
) -> None:
    add_trade(user_id(), "BTC", "BUY", at(1, hour=23))

    item = get_history(client, auth_headers).json()["items"][0]
    csv_row = client.get("/orders/history.csv", headers=auth_headers).text.split()[1]

    assert item["created_at"] == "2026-12-01T23:00:00Z"
    assert csv_row.startswith("2026-12-01T23:00:00+00:00,")
