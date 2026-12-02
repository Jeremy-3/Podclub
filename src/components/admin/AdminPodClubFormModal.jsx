import { useState } from "react";
import Button from "../common/Button";
import Input from "../common/Input";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";

export default function AdminPodClubFormModal({
  club,
  onClose,
  onSave,
}) {
  const [values, setValues] = useState({
    name: club?.name || "",
    description: club?.description || "",
    isPrivate: club?.is_private ?? false,
    isActive: club?.is_active ?? true,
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
      await onSave(club, {
        name: values.name.trim(),
        description: values.description.trim() || null,
        is_private: values.isPrivate,
        is_active: values.isActive,
      });
    } catch (requestError) {
      setError(requestError.message || "Could not save this PodClub.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={busy ? undefined : onClose}
      title={club ? "Edit PodClub" : "Create PodClub"}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {error && <p className="text-sm text-[#9b3828]" role="alert">{error}</p>}
        {!club && (
          <p className="rounded-xl bg-paper p-3 text-xs leading-5 text-ink-soft">
            PodClubs created here will be owned by your administrator account.
          </p>
        )}
        <Input
          id="admin-podclub-name"
          label="Name"
          value={values.name}
          onChange={(event) => setField("name", event.target.value)}
          required
          disabled={busy}
        />
        <Textarea
          id="admin-podclub-description"
          label="Description"
          value={values.description}
          onChange={(event) => setField("description", event.target.value)}
          rows={4}
          disabled={busy}
        />
        <label className="flex items-center gap-3 rounded-xl bg-paper p-3 text-sm font-medium">
          <input
            type="checkbox"
            checked={values.isPrivate}
            onChange={(event) => setField("isPrivate", event.target.checked)}
            disabled={busy}
            className="h-4 w-4 accent-plum"
          />
          Private PodClub
        </label>
        <label className="flex items-center gap-3 rounded-xl bg-paper p-3 text-sm font-medium">
          <input
            type="checkbox"
            checked={values.isActive}
            onChange={(event) => setField("isActive", event.target.checked)}
            disabled={busy}
            className="h-4 w-4 accent-plum"
          />
          PodClub is active
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" disabled={busy || !values.name.trim()}>
            {busy ? "Saving..." : club ? "Save changes" : "Create PodClub"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
