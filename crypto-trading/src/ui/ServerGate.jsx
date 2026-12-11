import { useCallback, useEffect, useState } from "react";
import { waitForServer } from "../../api/waitForServer";
import Backdrop from "./Backdrop";
import { Button } from "./Button";
import Logo from "./Logo";

// Only show the wake-up screen if the server is slow, so a warm server
// doesn't cause a flash.
const SHOW_AFTER_MS = 1_200;
const EXPECTED_WAKE_SECONDS = 60;

function ServerGate({ children }) {
  const [status, setStatus] = useState("checking");
  const [showScreen, setShowScreen] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const check = useCallback(async () => {
    setStatus("checking");
    setElapsed(0);
    const ok = await waitForServer();
    setStatus(ok ? "ready" : "down");
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  useEffect(() => {
    if (status !== "checking") return undefined;
    const reveal = setTimeout(() => setShowScreen(true), SHOW_AFTER_MS);
    const tick = setInterval(() => setElapsed((s) => s + 1), 1_000);
    return () => {
      clearTimeout(reveal);
      clearInterval(tick);
    };
  }, [status]);

  if (status === "ready") return children;
  if (status === "checking" && !showScreen) return null;

  const progress = Math.min(95, (elapsed / EXPECTED_WAKE_SECONDS) * 100);

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-8 p-6">
      <Backdrop />
      <Logo />
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-md animate-pop-in rounded-2xl border border-line bg-surface/80 p-8 text-center backdrop-blur"
      >
        {status === "checking" ? (
          <>
            <h1 className="text-lg font-semibold text-fg">
              Waking up the server…
            </h1>
            <p className="mt-2 text-sm text-fg-muted">
              The demo runs on free hosting that sleeps when nobody is using it.
              Starting it again takes up to a minute.
            </p>
            <div
              className="mt-6 h-1.5 overflow-hidden rounded-full bg-surface-3"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent to-[#9b5cff] transition-[width] duration-1000 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="num mt-2 text-xs text-fg-subtle">{elapsed}s</p>
          </>
        ) : (
          <>
            <h1 className="text-lg font-semibold text-fg">
              The server isn't responding
            </h1>
            <p className="mt-2 text-sm text-fg-muted">
              It may still be starting up or temporarily unavailable.
            </p>
            <Button onClick={check} className="mt-6">
              Try again
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default ServerGate;
