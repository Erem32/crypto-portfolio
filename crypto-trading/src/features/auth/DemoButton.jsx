import { Sparkles } from "lucide-react";
import { Button } from "../../ui/Button";
import { useDemoLogin } from "./useDemoLogin";

function DemoButton({ size = "md", className, children = "Try the demo" }) {
  const { start, loading, error } = useDemoLogin();
  return (
    <div className={className}>
      <Button size={size} onClick={start} disabled={loading} className="w-full">
        <Sparkles aria-hidden="true" className="size-4" />
        {loading ? "Setting up your demo…" : children}
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-center text-xs text-loss">
          {error}
        </p>
      )}
    </div>
  );
}

export default DemoButton;
