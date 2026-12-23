import hashlib
import os
from collections.abc import Iterator
from decimal import Decimal
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url

BACKEND_DIR = Path(__file__).resolve().parent.parent


def _default_test_database_url() -> str:
    """One test database per checkout, so test runs in separate worktrees
    can't drop each other's schema halfway through."""
    checkout = hashlib.sha1(str(BACKEND_DIR).lower().encode()).hexdigest()[:8]
    return f"postgresql+psycopg://app:app@localhost:5433/crypto_test_{checkout}"


# The app reads its settings at import time, so they must be set before any
# `app` import. Tests always use their own database, never the dev one.
TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL") or _default_test_database_url()
os.environ["DATABASE_URL"] = TEST_DATABASE_URL
os.environ["JWT_SECRET"] = "test-secret"
os.environ["CORS_ORIGINS"] = "http://localhost:5173"


def _create_test_database() -> None:
    url = make_url(TEST_DATABASE_URL)
    admin_engine = create_engine(
        url.set(database="postgres"), isolation_level="AUTOCOMMIT"
    )
    with admin_engine.connect() as conn:
        exists = conn.scalar(
            text("SELECT 1 FROM pg_database WHERE datname = :name"),
            {"name": url.database},
        )
        if not exists:
            conn.execute(text(f'CREATE DATABASE "{url.database}"'))
    admin_engine.dispose()


def alembic_config() -> Config:
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.set_main_option("sqlalchemy.url", TEST_DATABASE_URL)
    return config


def _migrate_from_scratch() -> None:
    """Start every test run from an empty schema, built only by migrations."""
    engine = create_engine(TEST_DATABASE_URL)
    with engine.begin() as conn:
        conn.execute(text("DROP SCHEMA public CASCADE"))
        conn.execute(text("CREATE SCHEMA public"))
    engine.dispose()
    command.upgrade(alembic_config(), "head")


_create_test_database()
_migrate_from_scratch()

from fastapi.testclient import TestClient  # noqa: E402

from app import schemas  # noqa: E402
from app.db import Base, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.routers import market  # noqa: E402

FAKE_COINS = [
    schemas.MarketCoin(
        symbol="BTC",
        name="Bitcoin",
        priceUSD=Decimal("50000"),
        change24hPct=Decimal("1.5"),
    ),
    schemas.MarketCoin(
        symbol="ETH",
        name="Ethereum",
        priceUSD=Decimal("3000"),
        change24hPct=Decimal("-2"),
    ),
    schemas.MarketCoin(
        symbol="DOGE",
        name="Dogecoin",
        priceUSD=Decimal("0.1"),
        change24hPct=Decimal("0"),
    ),
]


@pytest.fixture(autouse=True)
def fake_market(monkeypatch: pytest.MonkeyPatch) -> list[schemas.MarketCoin]:
    """Tests never call the real CoinGecko API, and the cache starts empty."""
    # A fresh list per test, so a test can change prices without leaking.
    coins = list(FAKE_COINS)
    monkeypatch.setattr(market, "fetch_from_coingecko", lambda: coins)
    monkeypatch.setattr(market, "_cached_data", None)
    monkeypatch.setattr(market, "_asked_at", None)
    monkeypatch.setattr(market, "_saved_at", None)
    monkeypatch.setattr(market, "_chart_cache", {})
    return coins


@pytest.fixture(autouse=True)
def clean_tables() -> Iterator[None]:
    yield
    table_names = ", ".join(t.name for t in Base.metadata.sorted_tables)
    with engine.begin() as conn:
        conn.execute(text(f"TRUNCATE {table_names} RESTART IDENTITY CASCADE"))


@pytest.fixture
def client() -> Iterator[TestClient]:
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def auth_headers(client: TestClient) -> dict[str, str]:
    credentials = {"email": "trader@example.com", "password": "password123"}
    client.post("/auth/register", json=credentials)
    token = client.post("/auth/login", json=credentials).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
