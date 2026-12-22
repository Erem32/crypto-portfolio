import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../../api/auth";
import AuthLayout from "../ui/AuthLayout";
import { Button } from "../ui/Button";
import { Field } from "../ui/Field";

export default function Register() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid, isDirty },
    watch,
  } = useForm({ mode: "onChange" });

  const onSubmit = async ({ email, password }) => {
    setServerError("");

    try {
      const res = await registerUser({ email, password });

      if (res.status === 409) {
        setServerError("An account with this email already exists.");
        return;
      }
      if (res.status === 422) {
        setServerError("Invalid data. Check your email and password.");
        return;
      }
      if (!res.ok) {
        setServerError(`Unexpected error (HTTP ${res.status}).`);
        return;
      }
      navigate("/login", { state: { registered: true } });
    } catch {
      setServerError("Could not reach the server. Try again in a moment.");
    }
  };

  const password = watch("password");

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start with $10,000 of simulated cash."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-accent-strong hover:text-fg">
            Sign in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field
          id="email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email", {
            required: "Email is required",
            pattern: { value: /\S+@\S+\.\S+/, message: "Enter a valid email" },
          })}
        />
        <Field
          id="password"
          type="password"
          label="Password"
          autoComplete="new-password"
          trailing={<span className="text-xs text-fg-subtle">min 8 characters</span>}
          error={errors.password?.message}
          {...register("password", {
            required: "Password is required",
            minLength: { value: 8, message: "At least 8 characters" },
            maxLength: { value: 72, message: "Too long" },
          })}
        />
        <Field
          id="confirm"
          type="password"
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register("confirm", {
            required: "Please confirm your password",
            validate: (v) => v === password || "Passwords do not match",
          })}
        />

        {serverError && (
          <p role="alert" className="rounded-lg bg-loss-soft px-3 py-2 text-sm text-loss">
            {serverError}
          </p>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={!isDirty || !isValid || isSubmitting}
        >
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}
