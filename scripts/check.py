"""Run every check the project relies on: lint, types, tests and the build.

Usage:
    python scripts/check.py              # backend and frontend
    python scripts/check.py --backend    # backend only
    python scripts/check.py --frontend   # frontend only

Backend tests need Postgres from docker-compose.yml (or TEST_DATABASE_URL).
"""

import argparse
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BACKEND = ROOT / "crypto-trading-backend"
FRONTEND = ROOT / "crypto-trading"


def backend_python() -> str:
    """Prefer the backend's virtualenv so the right tool versions are used."""
    for candidate in (
        BACKEND / ".venv" / "Scripts" / "python.exe",
        BACKEND / ".venv" / "bin" / "python",
    ):
        if candidate.exists():
            return str(candidate)
    return sys.executable


def backend_steps() -> list[tuple[str, list[str], Path]]:
    py = backend_python()
    return [
        ("ruff lint", [py, "-m", "ruff", "check", "."], BACKEND),
        ("ruff format", [py, "-m", "ruff", "format", "--check", "."], BACKEND),
        ("mypy", [py, "-m", "mypy"], BACKEND),
        ("pytest", [py, "-m", "pytest", "-q"], BACKEND),
    ]


def frontend_steps() -> list[tuple[str, list[str], Path]]:
    npm = shutil.which("npm") or "npm"
    return [
        ("eslint", [npm, "run", "lint"], FRONTEND),
        ("vitest", [npm, "test"], FRONTEND),
        ("vite build", [npm, "run", "build"], FRONTEND),
    ]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--backend", action="store_true", help="backend checks only")
    group.add_argument("--frontend", action="store_true", help="frontend checks only")
    args = parser.parse_args()

    steps = []
    if not args.frontend:
        steps += backend_steps()
    if not args.backend:
        steps += frontend_steps()

    # Keep output readable in CI logs and on Windows consoles.
    env = {**os.environ, "PYTHONIOENCODING": "utf-8", "FORCE_COLOR": "0"}
    results = []
    for name, command, cwd in steps:
        print(f"\n=== {name} ===", flush=True)
        started = time.monotonic()
        code = subprocess.run(command, check=False, cwd=cwd, env=env).returncode
        results.append((name, code == 0, time.monotonic() - started))

    print("\n=== summary ===")
    for name, passed, seconds in results:
        print(f"{'PASS' if passed else 'FAIL'}  {name} ({seconds:.1f}s)")

    failed = [name for name, passed, _ in results if not passed]
    if failed:
        print(f"\n{len(failed)} check(s) failed: {', '.join(failed)}")
        return 1
    print("\nAll checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
