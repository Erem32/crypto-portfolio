# Crypto Portfolio Simulator: frontend

The React single-page app for the simulator. See the [main README](../README.md) for the features, architecture and how to run the whole project.

## Layout

```
crypto-trading/
├── api/          API client and data hooks (auth, market, orders, portfolio, wake-up check)
├── context/      React contexts for the signed-in user and saved preferences
└── src/
    ├── pages/    one component per route, each loaded on demand
    ├── features/ page sections grouped by area (dashboard, market, coin, history, ...)
    ├── ui/       shared building blocks: layout, tables, modals, KPI strip, price ticker
    └── lib/      small formatting helpers
```

Every number the app shows (prices, totals, net worth, profit and loss) comes from the API. The frontend only sends what the user chose: a coin and a quantity.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on [localhost:5173](http://localhost:5173) |
| `npm test` | Vitest and Testing Library tests |
| `npm run lint` | ESLint, failing on any warning |
| `npm run build` | Production build into `dist/` |

## Configuration

Copy `.env.example` to `.env.local`. The only setting is `VITE_API_URL`, the address of the API (`http://localhost:8000` locally). Vite reads it at build time.
