"""Settings read from the environment once, at startup.

A missing required variable stops the app immediately with a clear message,
instead of failing later on the first request.
"""

import os

from dotenv import load_dotenv

load_dotenv()


def _require(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        raise RuntimeError(
            f"Environment variable {name} is not set. "
            "See crypto-trading-backend/.env.example."
        )
    return value


def _normalise_database_url(url: str) -> str:
    """Make every Postgres URL use the psycopg 3 driver, the only one installed."""
    for prefix in ("postgres://", "postgresql://", "postgresql+psycopg2://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url.removeprefix(prefix)
    return url


DATABASE_URL = _normalise_database_url(_require("DATABASE_URL"))
JWT_SECRET = _require("JWT_SECRET")
