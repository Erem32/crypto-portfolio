from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app import schemas
from app.db import engine
from app.routers import market
from app.services import demo


def start_demo(client: TestClient) -> tuple[dict, dict[str, str]]:
    response = client.post("/auth/demo")
    assert response.status_code == 201
    body = response.json()
    return body, {"Authorization": f"Bearer {body['access_token']}"}


def count(sql: str) -> int:
    with engine.connect() as conn:
        return conn.execute(text(sql)).scalar_one()


def test_demo_login_returns_a_working_token(client: TestClient) -> None:
    body, headers = start_demo(client)

    me = client.get("/auth/me", headers=headers).json()
    assert me["id"] == body["user"]["id"]
    assert me["is_demo"] is True
    assert me["email"].startswith("demo-")


def test_each_demo_login_gets_its_own_account(client: TestClient) -> None:
    first, _ = start_demo(client)
    second, _ = start_demo(client)

    assert first["user"]["id"] != second["user"]["id"]


def test_demo_portfolio_is_bought_at_market_prices(client: TestClient) -> None:
    _, headers = start_demo(client)

    holdings = client.get("/portfolio/", headers=headers).json()
    summary = client.get("/portfolio/summary", headers=headers).json()

    # SOL is in the demo basket but not in the fake market, so it's skipped.
    assert {h["symbol"] for h in holdings} == {"BTC", "ETH", "DOGE"}
    btc = next(h for h in holdings if h["symbol"] == "BTC")
    assert btc["avg_cost_usd"] == 50_000
    assert btc["quantity"] == pytest.approx(0.06)
    # Bought at the current price, so cash plus cost is the starting balance.
    assert summary["cash_usd"] + summary["cost_basis_usd"] == pytest.approx(
        10_000, abs=0.05
    )
    assert count("SELECT count(*) FROM transactions WHERE side = 'BUY'") == 3


def test_demo_history_is_backfilled_from_price_history(
    client: TestClient, fake_market: list[schemas.MarketCoin]
) -> None:
    # 168 hourly prices rising from 90% to 100% of today's price.
    for i, coin in enumerate(fake_market):
        start = coin.priceUSD * Decimal("0.9")
        step = (coin.priceUSD - start) / 167
        fake_market[i] = coin.model_copy(
            update={"sparkline": [float(start + step * n) for n in range(168)]}
        )

    _, headers = start_demo(client)
    series = client.get("/portfolio/performance?days=30", headers=headers).json()

    assert len(series) == 7
    values = [point["net_worth_usd"] for point in series]
    assert values == sorted(values), "older days were cheaper in this price history"
    assert values[0] < values[-1]


def test_demo_works_without_market_data(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    def down() -> list[schemas.MarketCoin]:
        raise market.HTTPException(status_code=502, detail="CoinGecko is down")

    monkeypatch.setattr(market, "fetch_from_coingecko", down)

    body, _ = start_demo(client)

    assert body["user"]["cash_usd"] == 10_000


def test_expired_demo_accounts_are_removed(client: TestClient) -> None:
    client.post(
        "/auth/register", json={"email": "old@example.com", "password": "password123"}
    )
    old, _ = start_demo(client)
    with engine.begin() as conn:
        conn.execute(text("UPDATE users SET created_at = now() - interval '25 hours'"))

    start_demo(client)

    with engine.connect() as conn:
        ids = conn.execute(text("SELECT id FROM users")).scalars().all()
    assert old["user"]["id"] not in ids
    assert count("SELECT count(*) FROM users WHERE email = 'old@example.com'") == 1
    assert (
        count(f"SELECT count(*) FROM holdings WHERE user_id = {old['user']['id']}") == 0
    )


def test_number_of_live_demo_accounts_is_capped(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(demo, "MAX_DEMO_ACCOUNTS", 2)

    first, _ = start_demo(client)
    start_demo(client)
    start_demo(client)

    assert count("SELECT count(*) FROM users WHERE is_demo") == 2
    assert count(f"SELECT count(*) FROM users WHERE id = {first['user']['id']}") == 0


@pytest.mark.parametrize(
    ("path", "payload"),
    [
        (
            "/auth/change-password",
            {"current_password": "x" * 8, "new_password": "y" * 8},
        ),
        ("/auth/change-email", {"email": "mine@example.com"}),
    ],
)
def test_demo_accounts_cannot_change_credentials(
    client: TestClient, path: str, payload: dict
) -> None:
    _, headers = start_demo(client)

    response = client.post(path, json=payload, headers=headers)

    assert response.status_code == 403


def test_registered_users_are_not_demo_accounts(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    me = client.get("/auth/me", headers=auth_headers).json()

    assert me["is_demo"] is False
