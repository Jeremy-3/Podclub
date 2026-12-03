import { useState } from "react";
import Button from "../common/Button";
import Input from "../common/Input";

export default function ProfilePasswordForm({ onSubmit }) {
  const [values, setValues] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const setField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (values.newPassword !== values.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setBusy(true);
    try {
      await onSubmit({
        current_password: values.currentPassword,
        new_password: values.newPassword,
      });
      setValues({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (requestError) {
      setError(requestError.message || "Could not change your password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="surface-card p-6 sm:p-8">
      <p className="eyebrow">Account security</p>
      <h2 className="mt-2 font-display text-2xl font-bold">Change password</h2>
      <p className="mt-2 text-sm leading-6 text-ink-soft">
        Choose a new password you do not use elsewhere.
      </p>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {error && <p className="text-sm text-[#9b3828]" role="alert">{error}</p>}
        <Input
          id="current-password"
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={values.currentPassword}
          onChange={(event) => setField("currentPassword", event.target.value)}
          required
          disabled={busy}
        />
        <Input
          id="new-password"
          label="New password"
          type="password"
          autoComplete="new-password"
          helperText="Use at least 8 characters with uppercase and lowercase letters, a number, and a special character. Maximum 72 UTF-8 bytes."
          value={values.newPassword}
          onChange={(event) => setField("newPassword", event.target.value)}
          required
          disabled={busy}
        />
        <Input
          id="confirm-password"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={(event) => setField("confirmPassword", event.target.value)}
          required
          disabled={busy}
        />
        <Button type="submit" disabled={busy}>
          {busy ? "Updating password..." : "Update password"}
        </Button>
      </form>
    </section>
  );
}
