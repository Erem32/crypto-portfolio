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

You need Python, Node.js, npm, and a running PostgreSQL database.

1. Create `crypto-trading-backend/.env` with your local database connection and a generated secret:

   ```dotenv
   DATABASE_URL=postgresql+psycopg2://user:password@localhost:5432/dbname
   JWT_SECRET=replace-with-a-random-secret
   ```

2. Install and start the backend from `crypto-trading-backend/`:

   ```bash
   python -m venv .venv
   # Activate .venv: .venv\Scripts\activate on Windows, or source .venv/bin/activate on macOS/Linux
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

   The API is available at [localhost:8000](http://localhost:8000), with interactive documentation at [localhost:8000/docs](http://localhost:8000/docs).

3. In a separate terminal, create `crypto-trading/.env`:

   ```dotenv
   VITE_API_URL=http://localhost:8000
   ```

   Then start the frontend:

   ```bash
   cd crypto-trading
   npm install
   npm run dev
   ```

   Vite normally serves the app at [localhost:5173](http://localhost:5173), an origin allowed by the backend.

## API and project structure

The API exposes routes for authentication (`/auth`), market data (`/market`), simulated orders (`/orders`), portfolio and performance (`/portfolio`), and health (`/health`). See the interactive API documentation for request and response details.

- [`crypto-trading-backend/`](crypto-trading-backend/) — FastAPI application and database models
- [`crypto-trading/`](crypto-trading/) — React frontend

## Future work

Docker Compose support, automated tests and CI, improved pagination and filtering, and additional form validation remain future work.
