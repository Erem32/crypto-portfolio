import { formatUSD } from "../../lib/format";

function AccountBasicInfo({ user }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6 ">
      <h1 className="text-xl font-semibold text-fg">Account</h1>
      <p className="mt-1 text-sm text-fg-muted">
        Basic information about your account.
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <p className="text-xs font-medium uppercase text-fg-muted">User ID</p>
          <p className="mt-1 text-sm text-fg">{user.id}</p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase text-fg-muted">Email</p>
          <p className="mt-1 text-sm text-fg">{user.email}</p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase text-fg-muted">
            Cash balance
          </p>
          <p className="mt-1 text-sm text-fg">
            {formatUSD(user.cash_usd)}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AccountBasicInfo;
