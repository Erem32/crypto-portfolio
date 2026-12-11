import { useCallback, useEffect, useState } from "react";
import { waitForServer } from "../../api/waitForServer";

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
    <div className="flex min-h-dvh items-center justify-center bg-zinc-100 p-6">
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm"
      >
        {status === "checking" ? (
          <>
            <h1 className="text-lg font-semibold text-zinc-900">
              Waking up the server…
            </h1>
            <p className="mt-2 text-sm text-zinc-600">
              The demo runs on free hosting that sleeps when nobody is using it.
              Starting it again takes up to a minute.
            </p>
            <div
              className="mt-6 h-2 overflow-hidden rounded-full bg-zinc-200"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-indigo-600 transition-[width] duration-1000 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-zinc-500">{elapsed}s</p>
          </>
        ) : (
          <>
            <h1 className="text-lg font-semibold text-zinc-900">
              The server isn't responding
            </h1>
            <p className="mt-2 text-sm text-zinc-600">
              It may still be starting up or temporarily unavailable.
            </p>
            <button
              type="button"
              onClick={check}
              className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default ServerGate;
