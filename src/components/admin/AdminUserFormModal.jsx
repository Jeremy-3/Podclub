import { useState } from "react";
import Button from "../common/Button";
import Input from "../common/Input";
import Modal from "../common/Modal";
import Select from "../common/Select";

export default function AdminUserFormModal({
  user,
  roles,
  canAssignRole,
  onClose,
  onSave,
}) {
  const [values, setValues] = useState({
    username: user?.username || "",
    email: user?.email || "",
    password: "",
    roleId: user?.role_id ? String(user.role_id) : "",
    isActive: user?.is_active ?? true,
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
    setBusy(true);
    try {
      if (user) {
        const changes = { is_active: values.isActive };
        if (canAssignRole) {
          changes.role_id = values.roleId ? Number(values.roleId) : null;
        }
        await onSave(user, changes);
      } else {
        await onSave({
          username: values.username.trim(),
          email: values.email.trim(),
          password: values.password,
          role_id: Number(values.roleId),
          is_active: values.isActive,
        });
      }
    } catch (requestError) {
      setError(requestError.message || "Could not save this account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={busy ? undefined : onClose}
      title={user ? "Edit member account" : "Create member account"}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {error && <p className="text-sm text-[#9b3828]" role="alert">{error}</p>}
        {!user && (
          <>
            <Input
              id="admin-new-username"
              label="Username"
              value={values.username}
              onChange={(event) => setField("username", event.target.value)}
              autoComplete="off"
              required
              disabled={busy}
            />
            <Input
              id="admin-new-email"
              label="Email"
              type="email"
              value={values.email}
              onChange={(event) => setField("email", event.target.value)}
              autoComplete="off"
              required
              disabled={busy}
            />
            <Input
              id="admin-new-password"
              label="Temporary password"
              type="password"
              value={values.password}
              onChange={(event) => setField("password", event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
              disabled={busy}
              helperText="At least 8 characters, including uppercase, lowercase, a number, and a special character."
            />
          </>
        )}
        {canAssignRole && (
          <Select
            id="admin-user-role"
            label="Platform role"
            value={values.roleId}
            onChange={(event) => setField("roleId", event.target.value)}
            required={!user}
            disabled={busy}
          >
            <option value="">{user ? "No platform role" : "Choose a role"}</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>{role.name}</option>
            ))}
          </Select>
        )}
        {user && (
          <label className="flex items-center gap-3 rounded-xl bg-paper p-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={values.isActive}
              onChange={(event) => setField("isActive", event.target.checked)}
              disabled={busy}
              className="h-4 w-4 accent-plum"
            />
            Account enabled
          </label>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button
            type="submit"
            disabled={busy || (!user && (!values.roleId || roles.length === 0))}
          >
            {busy ? "Saving..." : user ? "Save changes" : "Create account"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
