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


DEFAULT_CORS_ORIGINS = ("http://localhost:5173", "http://127.0.0.1:5173")


def _parse_origins(value: str) -> list[str]:
    """Split a comma-separated list of origins.

    Browsers send the Origin header without a trailing slash, so one pasted
    into the setting with a slash would never match.
    """
    return [o.strip().rstrip("/") for o in value.split(",") if o.strip()]


DATABASE_URL = _normalise_database_url(_require("DATABASE_URL"))
JWT_SECRET = _require("JWT_SECRET")
# Optional and free. Without it, CoinGecko counts requests per IP address, and a
# host shares its address with many other apps.
COINGECKO_API_KEY = os.getenv("COINGECKO_API_KEY", "").strip()
# Frontends allowed to call the API from a browser. Defaults to the Vite dev server.
CORS_ORIGINS = _parse_origins(os.getenv("CORS_ORIGINS", "")) or list(
    DEFAULT_CORS_ORIGINS
)
