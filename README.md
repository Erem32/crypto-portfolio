# Crypto Portfolio Simulator

A full-stack application for simulated cryptocurrency trading. A FastAPI backend handles accounts, market data, orders, and portfolio history; a React frontend presents holdings and performance.

**[Open the demo](https://peaceful-cascaron-37d88b.netlify.app/)** · **[Backend source](crypto-trading-backend/)** · **[Frontend source](crypto-trading/)**

The demo uses virtual funds only. Its backend may sleep on free hosting; if data does not appear immediately, wait briefly and refresh.

## What it does

- Provides account registration and JWT-based authentication.
- Fetches prices for a fixed set of cryptocurrencies from CoinGecko, with a 30-second server-side cache.
- Simulates buy and sell orders, validates balances, and records transactions and holdings.
- Stores daily net-worth snapshots and displays portfolio performance with Recharts.

New accounts start with $10,000 in virtual funds.

## Stack

**Backend:** Python, FastAPI, Pydantic, SQLAlchemy, PostgreSQL  
**Frontend:** React, Vite, Recharts, Tailwind CSS

## Run locally

You need Docker, Python 3.12+, Node.js 22 and npm.

1. Start PostgreSQL and the API with Docker Compose from `crypto-trading-backend/`:

   ```bash
   docker compose up -d --build --wait
   ```

   Postgres is published on port 5433 so it doesn't clash with a local install. The API container applies database migrations on start. The API is available at [localhost:8000](http://localhost:8000), with interactive documentation at [localhost:8000/docs](http://localhost:8000/docs).

   To run the API outside Docker instead, copy `.env.example` to `.env`, then:

   ```bash
   python -m venv .venv
   # Activate .venv: .venv\Scripts\activate on Windows, or source .venv/bin/activate on macOS/Linux
   pip install -r requirements-dev.txt
   alembic upgrade head
   uvicorn app.main:app --reload
   ```

   The schema is managed with [Alembic](https://alembic.sqlalchemy.org/) migrations in `crypto-trading-backend/migrations/`. A database created before migrations were added already has the tables, so mark it as up to date once with `alembic stamp head`.

2. In a separate terminal, copy `crypto-trading/.env.example` to `crypto-trading/.env.local` and start the frontend:

   ```bash
   cd crypto-trading
   npm install
   npm run dev
   ```

   Vite normally serves the app at [localhost:5173](http://localhost:5173), an origin allowed by the backend.

## Checks

One command runs every check: Ruff (lint and format), mypy, pytest, ESLint, Vitest and the production build.

```bash
python scripts/check.py              # everything
python scripts/check.py --backend    # or --frontend
```

Backend tests need the Postgres container from step 1 and use their own `crypto_test_<hash>` database, one per checkout. GitHub Actions runs the same script on every push to `main` and on pull requests.

## API and project structure

The API exposes routes for authentication (`/auth`), market data (`/market`), simulated orders (`/orders`), portfolio and performance (`/portfolio`), and health (`/health`). See the interactive API documentation for request and response details.

- [`crypto-trading-backend/`](crypto-trading-backend/) — FastAPI application and database models
- [`crypto-trading/`](crypto-trading/) — React frontend

## Future work

Improved pagination and filtering, and additional form validation remain future work.
