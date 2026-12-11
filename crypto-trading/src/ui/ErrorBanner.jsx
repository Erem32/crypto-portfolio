import { AlertTriangle } from "lucide-react";
import { Button } from "./Button";

function ErrorBanner({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex items-center gap-3 rounded-xl border border-loss/30 bg-loss-soft px-4 py-3 text-sm text-fg"
    >
      <AlertTriangle aria-hidden="true" className="size-4 shrink-0 text-loss" />
      <p className="flex-1">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export default ErrorBanner;
