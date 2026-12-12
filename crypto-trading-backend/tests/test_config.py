import os
import subprocess
import sys
from datetime import UTC, datetime
from pathlib import Path

import pytest
from jose import jwt

from app.config import _normalise_database_url, _parse_origins
from app.security import ALGORITHM, SECRET_KEY, create_access_token

BACKEND_DIR = Path(__file__).resolve().parent.parent


@pytest.mark.parametrize("missing", ["DATABASE_URL", "JWT_SECRET"])
def test_app_refuses_to_start_without_required_settings(
    missing: str, tmp_path: Path
) -> None:
    env = {**os.environ, missing: ""}
    # Run from an empty folder so no local .env file can fill the gap.
    result = subprocess.run(
        [sys.executable, "-c", "import app.main"],
        cwd=tmp_path,
        env={**env, "PYTHONPATH": str(BACKEND_DIR)},
        capture_output=True,
        text=True,
        check=False,
    )

    assert result.returncode != 0
    assert f"Environment variable {missing} is not set" in result.stderr


@pytest.mark.parametrize(
    ("url", "expected"),
    [
        ("postgres://u:p@host/db", "postgresql+psycopg://u:p@host/db"),
        (
            "postgresql://u:p@host/db?sslmode=require",
            "postgresql+psycopg://u:p@host/db?sslmode=require",
        ),
        ("postgresql+psycopg://u:p@host/db", "postgresql+psycopg://u:p@host/db"),
        ("postgresql+psycopg2://u:p@host/db", "postgresql+psycopg://u:p@host/db"),
    ],
)
def test_database_url_uses_psycopg_driver(url: str, expected: str) -> None:
    assert _normalise_database_url(url) == expected


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("", []),
        ("https://a.example", ["https://a.example"]),
        (
            " https://a.example/ , https://b.example,,",
            ["https://a.example", "https://b.example"],
        ),
    ],
)
def test_cors_origins_are_parsed_from_a_comma_separated_list(
    value: str, expected: list[str]
) -> None:
    assert _parse_origins(value) == expected


def test_access_token_expires_in_the_future() -> None:
    token = create_access_token({"sub": "1"})

    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

    assert datetime.fromtimestamp(payload["exp"], UTC) > datetime.now(UTC)
