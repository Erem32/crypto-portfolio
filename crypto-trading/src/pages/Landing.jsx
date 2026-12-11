import {
  Activity,
  CandlestickChart,
  LineChart,
  LockKeyhole,
  Wallet,
} from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { useMarket } from "../../api/useMarket";
import { useAuth } from "../../context/AuthContext";
import DemoButton from "../features/auth/DemoButton";
import MarketPreview from "../features/landing/MarketPreview";
import PriceTicker from "../features/landing/PriceTicker";
import Backdrop from "../ui/Backdrop";
import GithubIcon from "../ui/GithubIcon";
import { ButtonLink } from "../ui/Button";
import Logo from "../ui/Logo";

const REPO_URL = "https://github.com/Erem32/crypto-portfolio";

const FEATURES = [
  {
    icon: Activity,
    title: "Live market data",
    text: "Prices, 24-hour changes and 7-day charts for the top coins, refreshed every 30 seconds.",
  },
  {
    icon: Wallet,
    title: "Real profit and loss",
    text: "Every holding tracks its average cost, so you see exactly how each position is doing.",
  },
  {
    icon: LineChart,
    title: "Performance history",
    text: "Your net worth is recorded daily and charted over 7, 30 or 90 days.",
  },
  {
    icon: LockKeyhole,
    title: "Safe order handling",
    text: "Each order runs in one database transaction with the affected rows locked, so parallel orders can’t overspend.",
  },
];

const STACK = ["FastAPI", "PostgreSQL", "SQLAlchemy", "Alembic", "React", "Tailwind CSS"];

function Landing() {
  const { user, loading } = useAuth();
  const { coins, isLoading } = useMarket();

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <Backdrop />

      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="Home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <a
            href={REPO_URL}
            className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm text-fg-muted hover:text-fg sm:inline-flex"
          >
            <GithubIcon className="size-4" />
            Source
          </a>
          <ButtonLink to="/login" variant="ghost" size="sm">
            Sign in
          </ButtonLink>
          <ButtonLink to="/register" variant="secondary" size="sm">
            Sign up
          </ButtonLink>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-2 lg:pt-20 lg:pb-24">
          <div className="animate-pop-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/70 px-3 py-1 text-xs text-fg-muted">
              <CandlestickChart aria-hidden="true" className="size-3.5 text-accent-strong" />
              Paper trading with live prices
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-fg sm:text-5xl lg:text-6xl">
              Trade crypto
              <br />
              <span className="bg-gradient-to-r from-accent-strong to-[#c084fc] bg-clip-text text-transparent">
                without the risk.
              </span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-fg-muted sm:text-lg">
              Start with $10,000 of simulated cash, buy and sell at real market
              prices, and track your profit and loss as the market moves.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-start">
              <DemoButton size="lg" className="sm:w-56" />
              <ButtonLink to="/register" variant="secondary" size="lg">
                Create an account
              </ButtonLink>
            </div>
            <p className="mt-3 text-xs text-fg-subtle">
              The demo opens a fresh account with a starter portfolio. No sign-up.
            </p>
          </div>

          <MarketPreview coins={coins} loading={isLoading} />
        </section>

        <PriceTicker coins={coins} />

        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
            A trading terminal, minus the real money
          </h2>
          <p className="mt-3 max-w-xl text-fg-muted">
            Everything is calculated on the server from live prices, the same
            way a real brokerage would.
          </p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="rounded-xl border border-line bg-surface/70 p-6 transition-colors hover:border-line-strong"
              >
                <span className="grid size-10 place-items-center rounded-lg bg-accent-soft">
                  <Icon aria-hidden="true" className="size-5 text-accent-strong" />
                </span>
                <h3 className="mt-4 font-semibold text-fg">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="flex flex-col items-center gap-6 rounded-2xl border border-line bg-gradient-to-br from-surface to-surface-2 px-6 py-12 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-fg">
              See it in action
            </h2>
            <DemoButton size="lg" className="w-full max-w-xs" />
            <ul className="flex flex-wrap justify-center gap-2" aria-label="Built with">
              {STACK.map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-line px-2.5 py-1 text-xs text-fg-muted"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-fg-subtle sm:flex-row sm:px-6">
          <p>Simulated trading. No real money is involved.</p>
          <p>
            Market data from CoinGecko ·{" "}
            <a href={REPO_URL} className="hover:text-fg">
              Source on GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
