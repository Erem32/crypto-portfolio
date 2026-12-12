import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getRecentTransactions } from "../../api/apiTransactions";
import { useAuth } from "../../context/AuthContext";
import AccountPerformanceStats from "../features/account/AccountPerformanceStats";
import AccountSecurityForm from "../features/account/AccountSecurityForm";
import AccountTransactionPanel from "../features/account/AccountTransactionPanel";
import PreferencesPanel from "../features/account/PreferencesPanel";
import { formatUSD } from "../lib/format";
import { initialsOf } from "../lib/initials";
import { Button, ButtonLink } from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";

function Account() {
  const navigate = useNavigate();
  const { user, logout, refreshUser } = useAuth();
  const [tx, setTx] = useState({ items: [], loading: true, error: "" });

  useEffect(() => {
    let cancelled = false;
    getRecentTransactions(5)
      .then((items) => !cancelled && setTx({ items, loading: false, error: "" }))
      .catch((err) => !cancelled && setTx({ items: [], loading: false, error: err.message }));
    return () => {
      cancelled = true;
    };
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="space-y-4">
      <AccountPerformanceStats transactions={tx.items} />

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader title="Profile" />
          <div className="flex items-center gap-4 p-4 sm:p-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-[#9b5cff] text-base font-semibold text-white">
              {initialsOf(user.email)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-fg">{user.email}</p>
              <p className="num text-xs text-fg-subtle">Account #{user.id}</p>
            </div>
          </div>
          <dl className="mx-4 mb-4 flex items-center justify-between rounded-lg border border-line bg-canvas/60 px-3 py-2.5 sm:mx-5">
            <dt className="text-sm text-fg-muted">Cash balance</dt>
            <dd className="num text-sm font-semibold text-fg">{formatUSD(user.cash_usd)}</dd>
          </dl>
          <div className="border-t border-line p-4 sm:p-5">
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              <LogOut aria-hidden="true" className="size-3.5" />
              Log out
            </Button>
          </div>
        </Card>

        <div className="lg:col-span-3">
          {user.is_demo ? (
            <Card className="h-full">
              <CardHeader
                title="Demo account"
                description="This account was created for you and is removed after 24 hours."
              />
              <div className="space-y-4 p-4 text-sm text-fg-muted sm:p-5">
                <p>
                  Trade freely: prices are live, but the money isn’t real. To
                  keep a portfolio, create your own account.
                </p>
                <ButtonLink to="/register" variant="secondary" size="sm">
                  Create an account
                </ButtonLink>
              </div>
            </Card>
          ) : (
            <AccountSecurityForm user={user} refreshUser={refreshUser} />
          )}
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-5">
        <AccountTransactionPanel
          className="lg:col-span-3"
          transactions={tx.items}
          loading={tx.loading}
          error={tx.error}
        />
        <PreferencesPanel className="lg:col-span-2" />
      </div>
    </div>
  );
}

export default Account;
