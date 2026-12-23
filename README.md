# Crypto Portfolio Simulator

[![CI](https://github.com/Erem32/crypto-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Erem32/crypto-portfolio/actions/workflows/ci.yml)

A full-stack crypto paper-trading platform with live prices, a trading-terminal interface and $10,000 of virtual cash. The FastAPI and PostgreSQL backend handles money properly: parallel orders can't double-spend, and every balance is stored and calculated as an exact decimal, never a float.

- **Safe under concurrency:** fire eight $3,000 orders at a $10,000 account at the same moment and exactly three fill, leaving $1,000. A test proves it on every pull request.
- **The server owns the numbers:** the browser sends a coin and a quantity, and the API sets the price, the balance and the profit and loss.
- **Tested and deployed:** 89 backend tests with a real PostgreSQL, 58 frontend tests, CI on every pull request and a live deployment on Render and Neon.

**[Open the live demo](https://crypto-portfolio-1.onrender.com/)**: click **Try the demo** and you are trading from your own account, funded with virtual cash, with no sign-up. After a quiet period the API takes up to a minute to wake, and the app shows its progress.

![Dashboard](docs/screenshots/dashboard.webp)

| Coin detail | Trade history |
|---|---|
| ![Coin page with price chart and order panel](docs/screenshots/coin.webp) | ![Trade history with filters and CSV export](docs/screenshots/history.webp) |

<p>
  <img src="docs/screenshots/mobile-dashboard.webp" alt="Dashboard on a phone" width="260">
  <img src="docs/screenshots/mobile-coin.webp" alt="Coin page on a phone" width="260">
</p>

## Features

- **Market**: 14 coins with live prices, 24h change and 7-day sparklines, refreshed every 30 seconds.
- **Coin pages**: an interactive price chart (1D, 7D, 1M, 1Y), market stats, your position in the coin, and a buy/sell panel with 25–100% shortcuts.
- **Portfolio and dashboard**: net worth, unrealised profit and loss from each position's average cost, allocation, and a daily net-worth history.
- **Trade history**: filter by coin, side and date range, page through results, and export the filtered list as CSV.
- **Accounts**: registration and JWT sign-in, plus one-click demo accounts that clean themselves up after 24 hours.

## Architecture

```mermaid
flowchart LR
    B["Browser<br/>React + Vite (static files)"] -- "HTTPS, JSON, JWT" --> A["FastAPI<br/>SQLAlchemy + Alembic"]
    A -- "SQL" --> D[("PostgreSQL")]
    A -- "cached HTTP" --> C["CoinGecko API"]
```

| Part | Hosting | Code |
|---|---|---|
| Frontend | Render Static Site | [`crypto-trading/`](crypto-trading/) |
| API | Render Web Service | [`crypto-trading-backend/`](crypto-trading-backend/) |
| Database | Neon (serverless Postgres) | migrations in [`crypto-trading-backend/migrations/`](crypto-trading-backend/migrations/) |

The browser never talks to the database or to CoinGecko directly: every price, total and balance comes from the API.

## Engineering decisions

- **Exact money arithmetic.** Amounts are `Numeric` columns and `Decimal` in Python (2 decimals for USD, 10 for coin quantities), never floats, so totals don't drift by fractions of a cent. A buyer's cost is rounded up and a seller's money down, so splitting an order into tiny ones never pays.
- **No double spending.** An order locks the user's row and the affected holding with `SELECT ... FOR UPDATE` and changes them in one transaction. Sells are protected the same way, so coins can't be oversold.
- **The server calculates, the client displays.** Order prices, net worth, profit and loss, and the daily snapshots are all computed on the server from its own market data; the frontend only sends what the user chose (coin and quantity).
- **Gentle on the free CoinGecko tier.** Market data is cached for 30 seconds and chart data per coin and range for 1 to 10 minutes. If CoinGecko fails, the API keeps serving the last good prices, and the website shows how old they are. A copy in PostgreSQL makes this work right after a restart too ([`market_store.py`](crypto-trading-backend/app/services/market_store.py)).
- **Schema changes as migrations.** Every change, from the move to `Numeric` to the trade-history index, is an Alembic migration, applied automatically when the API starts.
- **Fast first load.** Each page is its own JavaScript chunk, and the chart library is only downloaded on pages that draw a chart.

### Placing an order

The browser sends only the coin and the quantity. The price comes from the server's market data, and the balance check and the updates happen inside one transaction that holds row locks, so two orders from the same user run one after the other ([`app/services/trading.py`](crypto-trading-backend/app/services/trading.py)).

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as FastAPI
    participant M as Market data cache
    participant D as PostgreSQL
    B->>A: POST /orders/buy (symbol, quantity) with JWT
    A->>M: Current price for the symbol
    M-->>A: Price from CoinGecko, cached for 30 s
    A->>D: SELECT user FOR UPDATE
    Note over A,D: A parallel order from the same user waits here
    alt Not enough cash
        A->>D: ROLLBACK
        A-->>B: 400 Insufficient cash
    else Enough cash
        A->>D: SELECT holding FOR UPDATE
        A->>D: Update cash, insert or update holding with the new average cost
        A->>D: INSERT transaction, then COMMIT
        A-->>B: 200 with the trade, priced by the server
    end
```

A sell takes the same two locks in the same order, which rules out deadlocks between a buy and a sell.

## Stack

- **Backend:** Python 3.12, FastAPI, SQLAlchemy 2, Alembic, Pydantic, PostgreSQL, pytest, Ruff, mypy
- **Frontend:** React 19, Vite, React Router, Tailwind CSS 4, Recharts, Vitest, Testing Library, ESLint
- **Tooling:** Docker Compose, GitHub Actions, Render, Neon

## Project structure

```
crypto-portfolio/
├── crypto-trading-backend/   FastAPI service
│   ├── app/
│   │   ├── routers/          HTTP endpoints: auth, market, orders, portfolio
│   │   ├── services/         trading, portfolio valuation, demo accounts
│   │   ├── models.py         SQLAlchemy tables
│   │   └── schemas.py        Pydantic request and response models
│   ├── migrations/           Alembic migrations
│   ├── tests/                pytest suite, run against a real PostgreSQL
│   └── docker-compose.yml    Postgres and the API for local development
├── crypto-trading/           React frontend, described in its own README
├── scripts/check.py          one command for every lint, type check, test and build
├── .github/workflows/        CI and the scheduled keep-awake ping
├── render.yaml               Render Blueprint for the API and the static site
└── docs/screenshots/         images used in this README
```

## Run locally

You need Docker, Python 3.12+, Node.js 22 and npm.

1. Start PostgreSQL and the API with Docker Compose from `crypto-trading-backend/`:

   ```bash
   docker compose up -d --build --wait
   ```

   Postgres is published on port 5433 so it doesn't clash with a local install. The API container applies the migrations on start and serves [localhost:8000](http://localhost:8000), with interactive documentation at [localhost:8000/docs](http://localhost:8000/docs).

   To run the API outside Docker instead, copy `.env.example` to `.env` and start only the database:

   ```bash
   docker compose up -d --wait db
   python -m venv .venv
   # Activate .venv: .venv\Scripts\activate on Windows, or source .venv/bin/activate on macOS/Linux
   pip install -r requirements-dev.txt
   alembic upgrade head
   uvicorn app.main:app --reload
   ```

2. In a separate terminal, copy `crypto-trading/.env.example` to `crypto-trading/.env.local` and start the frontend:

   ```bash
   cd crypto-trading
   npm install
   npm run dev
   ```

   Vite serves the app at [localhost:5173](http://localhost:5173), an origin the API allows by default.

## Tests and checks

The backend has 89 pytest tests that run with a real PostgreSQL database, not mocks or SQLite. The frontend has 58 Vitest and Testing Library tests. Some of the backend tests:

- **Concurrency** ([`test_concurrent_orders.py`](crypto-trading-backend/tests/test_concurrent_orders.py)): parallel buys can't overspend cash and parallel sells can't oversell a coin.
- **Migrations** ([`test_migrations.py`](crypto-trading-backend/tests/test_migrations.py)): the schema built only from Alembic migrations must match the SQLAlchemy models, so a forgotten migration fails CI.
- **Profit and loss** ([`test_pnl.py`](crypto-trading-backend/tests/test_pnl.py)): average cost, unrealised P&L and the portfolio summary come out as exact decimals.
- **Market data** ([`test_market.py`](crypto-trading-backend/tests/test_market.py)): caching per coin and range, serving the last good data when CoinGecko fails, also after a restart, and asking only once when many requests arrive together.

One command runs every check: Ruff (lint and format), mypy, pytest, ESLint, Vitest and the production build.

```bash
python scripts/check.py              # everything
python scripts/check.py --backend    # or --frontend
```

Backend tests need the Postgres container from step 1. They use their own `crypto_test_<hash>` database, one per checkout, rebuilt from the migrations on every run.

## CI and deployment

Every change goes through a pull request. GitHub Actions runs the same `scripts/check.py` on the pull request and again on `main`, and Render redeploys from `main`.

```mermaid
flowchart LR
    PR["Pull request"] --> BE["Backend job<br/>Ruff, mypy, pytest<br/>on Postgres 16"]
    PR --> FE["Frontend job<br/>ESLint, Vitest,<br/>Vite build"]
    BE --> M{"Both green?<br/>Merge into main"}
    FE --> M
    M --> API["Render Web Service<br/>Docker build, migrations<br/>run on startup"]
    M --> WEB["Render Static Site<br/>rebuilt when the<br/>frontend changes"]
    K["Scheduled workflow<br/>on weekdays"] -. "GET /health" .-> API
```

[`render.yaml`](render.yaml) describes both services as a Render Blueprint. Secrets (`DATABASE_URL`, `JWT_SECRET` and the free `COINGECKO_API_KEY`) are set in the Render dashboard, never committed. `CORS_ORIGINS` lists the frontend URLs allowed to call the API, and `VITE_API_URL` tells the frontend build where the API is. A [scheduled workflow](.github/workflows/keep-awake.yml) pings the API on weekdays to reduce cold starts; GitHub's timing for scheduled runs is not exact.

## API

Routes are grouped under `/auth`, `/market`, `/orders`, `/portfolio` and `/health`. The interactive documentation at `/docs` lists every request and response.

## License

[MIT](LICENSE)
