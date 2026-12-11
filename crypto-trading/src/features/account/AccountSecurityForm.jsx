import { useState } from "react";
import { changePassword, changeEmail } from "../../../api/auth";
import { Button } from "../../ui/Button";
import { Card, CardHeader } from "../../ui/Card";
import { Field } from "../../ui/Field";

function AccountSecurityForm({ user, refreshUser }) {
  const [emailInput, setEmailInput] = useState(user?.email ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [securityMessage, setSecurityMessage] = useState("");
  const [securityType, setSecurityType] = useState("info"); // "info" | "success" | "error"
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSecuritySubmit(e) {
    e.preventDefault();
    setSecurityMessage("");
    setSecurityType("info");

    const wantsPasswordChange = newPassword.trim().length > 0;
    const wantsEmailChange = emailInput.trim() !== (user?.email ?? "").trim();

    if (!wantsPasswordChange && !wantsEmailChange) {
      setSecurityType("info");
      setSecurityMessage("There are no changes to save.");
      return;
    }

    // For password change we require current password
    if (wantsPasswordChange && !currentPassword) {
      setSecurityType("error");
      setSecurityMessage("Please enter your current password.");
      return;
    }

    if (wantsPasswordChange && newPassword.length < 8) {
      setSecurityType("error");
      setSecurityMessage("New password must be at least 8 characters long.");
      return;
    }

    if (wantsPasswordChange && newPassword === currentPassword) {
      setSecurityType("error");
      setSecurityMessage(
        "New password must be different from the current one."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      if (wantsPasswordChange) {
        const resp = await changePassword({
          currentPassword,
          newPassword,
        });

        if (!resp.ok) {
          let detail = "We couldn't update your password.";
          try {
            const data = await resp.json();
            if (data?.detail) detail = data.detail;
          } catch {
            // ignore JSON parse errors
          }
          throw new Error(detail);
        }
      }

      if (wantsEmailChange) {
        const resp = await changeEmail({ email: emailInput });

        if (!resp.ok) {
          let detail = "We couldn't update your email.";
          try {
            const data = await resp.json();
            if (data?.detail) detail = data.detail;
          } catch {
            // ignore JSON parse errors
          }
          throw new Error(detail);
        }

        if (typeof refreshUser === "function") {
          await refreshUser();
        }
      }

      setSecurityType("success");
      if (wantsPasswordChange && wantsEmailChange) {
        setSecurityMessage("Your email and password have been updated.");
      } else if (wantsPasswordChange) {
        setSecurityMessage("Your password has been updated.");
      } else {
        setSecurityMessage("Your email has been updated.");
      }

      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setSecurityType("error");
      setSecurityMessage(
        err?.message || "We couldn't update your account settings."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const messageColor =
    securityType === "success"
      ? "text-gain"
      : securityType === "error"
        ? "text-loss"
        : "text-fg-muted";

  return (
    <Card>
      <CardHeader
        title="Security"
        description="Change the email or password for this account."
      />
      <form onSubmit={handleSecuritySubmit} className="space-y-4 p-4 sm:p-5">
        <Field
          id="account-email"
          type="email"
          label="Email"
          autoComplete="email"
          value={emailInput}
          onChange={(e) => setEmailInput(e.target.value)}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="current-password"
            type="password"
            label="Current password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Field
            id="new-password"
            type="password"
            label="New password"
            autoComplete="new-password"
            hint="At least 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>

        {securityMessage && (
          <p role="status" className={`text-sm ${messageColor}`}>
            {securityMessage}
          </p>
        )}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </Card>
  );
}

export default AccountSecurityForm;
