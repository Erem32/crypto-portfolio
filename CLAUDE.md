# Crypto Portfolio Simulator

Simulated crypto trading app. FastAPI + PostgreSQL backend in
`crypto-trading-backend/`, React + Vite frontend in `crypto-trading/`
(note that the frontend's `api/` and `context/` folders sit outside `src/`).

## Rules

- Money and quantities are `Decimal` / `Numeric`, never `float`.
- Any change to a balance or holding happens in one transaction with the
  affected rows locked.
- The frontend never sends values the server should calculate (prices, net
  worth, holdings).
- Schema changes go through Alembic migrations.
- Never read `.env` files. Use the `.env.example` files.
- Run the full check command before every commit and keep `main` green.

## Commands

Postgres runs in Docker on host port 5433 (5432 is reserved for a local
install). Backend tests use their own `crypto_test_<hash>` database on that
server, one per checkout so separate worktrees never collide. It is created
automatically by `tests/conftest.py`, which rebuilds the schema from the
migrations on every run. Set `TEST_DATABASE_URL` to use a different one.

```sh
# Start Postgres and the API (from crypto-trading-backend/)
docker compose up -d --build --wait

# Backend setup (from crypto-trading-backend/)
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements-dev.txt   # bin/python on macOS/Linux

# Migrations (from crypto-trading-backend/, with the venv active)
alembic upgrade head                              # apply
alembic revision --autogenerate -m "describe it"  # after changing app/models.py

# Dependencies (from crypto-trading-backend/): edit requirements.in, then
uv pip compile requirements.in --universal --python-version 3.12 -o requirements.txt

# Frontend setup (from crypto-trading/)
npm install

# Full check: Ruff, mypy, pytest, ESLint, Vitest, Vite build (from the repo root)
python scripts/check.py
python scripts/check.py --backend    # or --frontend

# Frontend dev server on http://localhost:5173 (from crypto-trading/)
npm run dev
```

CI (`.github/workflows/ci.yml`) runs the same `scripts/check.py` on every push
to `main` and on pull requests.
