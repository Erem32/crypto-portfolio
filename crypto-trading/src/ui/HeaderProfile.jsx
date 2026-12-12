import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { formatUSD } from "../lib/format";
import { initialsOf } from "../lib/initials";
import { ButtonLink } from "./Button";
import Skeleton from "./Skeleton";

function HeaderProfile() {
  const navigate = useNavigate();
  const { user, logout, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    }
    function onKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (loading) {
    return <Skeleton className="h-9 w-40" />;
  }

  if (!user) {
    return (
      <ButtonLink to="/login" variant="secondary" size="sm">
        Sign in
      </ButtonLink>
    );
  }

  function go(path) {
    setOpen(false);
    navigate(path);
  }

  function handleLogout() {
    logout();
    go("/login");
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-2.5 rounded-lg py-1 pr-2 pl-1 transition-colors hover:bg-surface-2"
      >
        <span className="grid size-7 place-items-center rounded-full border border-line-strong bg-surface-3 text-2xs font-semibold text-fg">
          {initialsOf(user.email)}
        </span>
        <span className="hidden flex-col items-start sm:flex">
          <span className="max-w-[180px] truncate text-xs text-fg-muted">
            {user.is_demo ? "Demo account" : user.email}
          </span>
          <span className="num text-sm font-semibold text-fg">
            {formatUSD(user.cash_usd ?? 0)}
          </span>
        </span>
        <ChevronDown aria-hidden="true" className="size-4 text-fg-subtle" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-10 z-40 w-64 animate-pop-in overflow-hidden rounded-xl border border-line-strong bg-surface-2 shadow-2xl shadow-black/50"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="text-xs text-fg-subtle">Signed in as</p>
            <p className="truncate text-sm font-medium text-fg">{user.email}</p>
            <p className="num mt-1 text-xs text-fg-muted sm:hidden">
              Cash {formatUSD(user.cash_usd ?? 0)}
            </p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => go("/account")}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-fg-muted hover:bg-surface-3 hover:text-fg"
          >
            <UserRound aria-hidden="true" className="size-4" />
            Account
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-loss hover:bg-loss-soft"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default HeaderProfile;
