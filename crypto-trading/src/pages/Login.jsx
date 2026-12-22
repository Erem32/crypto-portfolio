import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";
import DemoButton from "../features/auth/DemoButton";
import AuthLayout from "../ui/AuthLayout";
import { Button } from "../ui/Button";
import { Field } from "../ui/Field";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setSubmitting(true);

    try {
      const res = await loginUser({
        email: e.target.email.value,
        password: e.target.password.value,
      });

      if (res.status === 401) {
        setServerError("Invalid email or password.");
        return;
      }
      if (!res.ok) {
        setServerError(`Unexpected error (HTTP ${res.status}).`);
        return;
      }

      const data = await res.json();
      login(data.access_token, data.user);
      navigate(location.state?.from?.pathname ?? "/dashboard", {
        replace: true,
      });
    } catch {
      setServerError("Could not reach the server. Try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your trading account."
      footer={
        <>
          Don’t have an account?{" "}
          <Link to="/register" className="font-medium text-accent-strong hover:text-fg">
            Create one
          </Link>
        </>
      }
    >
      <DemoButton />
      <p className="mt-2 text-center text-xs text-fg-subtle">
        A fresh account with a starter portfolio. No sign-up needed.
      </p>

      <div className="my-6 flex items-center gap-3 text-xs text-fg-subtle">
        <span className="h-px flex-1 bg-line" />
        or sign in with email
        <span className="h-px flex-1 bg-line" />
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          id="email"
          name="email"
          type="email"
          label="Email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
        <Field
          id="password"
          name="password"
          type="password"
          label="Password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
        />

        {location.state?.registered && !serverError && (
          <p role="status" className="rounded-lg bg-gain-soft px-3 py-2 text-sm text-gain">
            Account created. Sign in to start trading.
          </p>
        )}
        {serverError && (
          <p role="alert" className="rounded-lg bg-loss-soft px-3 py-2 text-sm text-loss">
            {serverError}
          </p>
        )}

        <Button
          type="submit"
          variant="secondary"
          className="w-full"
          disabled={submitting}
        >
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default Login;
