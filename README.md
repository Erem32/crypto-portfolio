# Crypto Portfolio Simulator

[![CI](https://github.com/Erem32/crypto-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Erem32/crypto-portfolio/actions/workflows/ci.yml)

A crypto trading simulator. Start with $10,000 of simulated cash, buy and sell
at live market prices, and track profit and loss as the market moves.

**[Try the live demo](https://peaceful-cascaron-37d88b.netlify.app/)**. "Try the demo" opens a
fresh account with a starter portfolio, no sign-up needed. The backend runs on
free hosting and may take up to a minute to wake up.

![Dashboard](docs/screenshots/dashboard.webp)

<p>
  <img src="docs/screenshots/landing.webp" width="49%" alt="Landing page" />
  <img src="docs/screenshots/portfolio.webp" width="49%" alt="Portfolio with profit and loss" />
</p>
<p>
  <img src="docs/screenshots/market.webp" width="66%" alt="Market with live prices" />
  <img src="docs/screenshots/mobile-dashboard.webp" width="16%" alt="Dashboard on a phone" />
  <img src="docs/screenshots/mobile-market.webp" width="16%" alt="Market on a phone" />
</p>

## Features

- **Live market:** prices, 24-hour change and 7-day charts for the top coins from
  CoinGecko, cached on the server for 30 seconds. Sortable, with price changes
  flashing as they arrive.
- **Trading:** buy and sell orders with balance checks and a full transaction
  history.
- **Profit and loss:** each holding keeps its average cost, so the portfolio
  shows cost basis and unrealised P&L per position and in total.
- **Performance history:** net worth is recorded once a day and charted over 7,
  30 or 90 days.
- **One-click demo:** throwaway accounts with a starter portfolio, removed after
  24 hours.
- **Responsive:** sidebar on desktop, bottom tab bar on phones.

## How it works

```mermaid
flowchart LR
    Browser["React app<br/>(Netlify)"] -->|"JSON over HTTPS, JWT"| API["FastAPI<br/>(Render)"]
    API -->|SQLAlchemy| DB[("PostgreSQL<br/>(Neon)")]
    API -->|"prices, cached 30 s"| CG["CoinGecko API"]
```

Some decisions worth pointing out:

- **Money is never a float.** Amounts are `Numeric` columns and `Decimal` in
  Python: cash to the cent, coin quantities and prices to 10 decimal places.
  A test shows that buying 0.1 three times gives exactly 0.3.
- **Orders are safe under concurrency.** Each order runs in one transaction that
  locks the user row, then the holding (`SELECT … FOR UPDATE`, always in that
  order). A test fires 8 buys at once against a balance that covers 3, and
  exactly 3 succeed.
- **The server calculates every value.** The browser sends only a symbol and a
  quantity. Prices, holdings, P&L and net worth all come from the API, so a
  client can't record a made-up value.
- **Schema changes go through Alembic migrations.** Tests rebuild the database
  from the migrations on every run, and a test fails if the models and
  migrations drift apart.
- **Demo accounts clean up after themselves.** Each demo login deletes accounts
  older than 24 hours and caps how many exist at once, with no background
  worker needed. The demo portfolio is bought through the normal order code.

## Stack

**Backend:** Python 3.12, FastAPI, SQLAlchemy 2, Pydantic 2, Alembic,
PostgreSQL, pytest, Ruff, mypy  
**Frontend:** React 19, Vite, Tailwind CSS 4, Recharts, React Router, Vitest,
Testing Library, ESLint  
**Tooling:** Docker Compose, GitHub Actions

## Run locally

You need Docker, Python 3.12+, Node.js 22 and npm.

1. Start PostgreSQL and the API with Docker Compose from `crypto-trading-backend/`:

   ```bash
   docker compose up -d --build --wait
   ```

   Postgres is published on port 5433 so it doesn't clash with a local install.
   The API container applies database migrations on start. The API is available
   at [localhost:8000](http://localhost:8000), with interactive documentation at
   [localhost:8000/docs](http://localhost:8000/docs).

   To run the API outside Docker instead, copy `.env.example` to `.env`, then:

   ```bash
   python -m venv .venv
   # Activate .venv: .venv\Scripts\activate on Windows, or source .venv/bin/activate on macOS/Linux
   pip install -r requirements-dev.txt
   alembic upgrade head
   uvicorn app.main:app --reload
   ```

2. In a separate terminal, copy `crypto-trading/.env.example` to
   `crypto-trading/.env.local` and start the frontend:

   ```bash
   cd crypto-trading
   npm install
   npm run dev
   ```

   Vite serves the app at [localhost:5173](http://localhost:5173).

## Checks

One command runs every check: Ruff (lint and format), mypy, pytest, ESLint,
Vitest and the production build.

```bash
python scripts/check.py              # everything
python scripts/check.py --backend    # or --frontend
```

Backend tests need the Postgres container from step 1 and use their own
`crypto_test` database. GitHub Actions runs the same script on every push to
`main` and on pull requests.

## Project structure

```
crypto-trading-backend/
  app/
    routers/       HTTP endpoints: auth, market, orders, portfolio, health
    services/      trading (locked orders), portfolio valuation, demo accounts
    models.py      SQLAlchemy models
    schemas.py     Pydantic request and response models
  migrations/      Alembic migrations
  tests/           pytest suite, including concurrency and migration tests
crypto-trading/
  api/             fetch client and data hooks
  context/         auth and settings state
  src/
    pages/         one component per route
    features/      page sections (dashboard, market, portfolio, account, landing)
    ui/            shared components and the design system
scripts/check.py   the full check command
```

## Deployment

The frontend is a static build on Netlify. The API runs as a Docker image on
Render (see [`render.yaml`](render.yaml)) and applies migrations on start.
Render's free tier sleeps when idle, so the frontend shows a wake-up screen
until the API answers.
