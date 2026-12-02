import { useState } from "react";
import Button from "../common/Button";
import Input from "../common/Input";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";
import { createPodClub } from "../../api/podclubs";

export default function CreateClubModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    isPrivate: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await createPodClub({
        name: form.name.trim(),
        description: form.description.trim() || null,
        is_private: form.isPrivate,
      });
      const club = response.data ?? response;
      onCreated(club);
      setForm({ name: "", description: "", isPrivate: false });
      onClose();
    } catch (requestError) {
      setError(requestError.message || "Could not create this PodClub.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Create a PodClub">
      <form className="space-y-5" onSubmit={handleSubmit}>
        {error && <p className="rounded-xl bg-[#9b3828]/10 p-3 text-sm text-[#9b3828]" role="alert">{error}</p>}
        <Input
          id="create-club-name"
          label="Name"
          value={form.name}
          onChange={(event) => updateForm("name", event.target.value)}
          required
          maxLength={100}
          autoComplete="off"
        />
        <Textarea
          id="create-club-description"
          label="Description"
          value={form.description}
          onChange={(event) => updateForm("description", event.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="What will your club talk about?"
        />
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={form.isPrivate}
            onChange={(event) => updateForm("isPrivate", event.target.checked)}
            className="mt-1 accent-tangerine"
          />
          <span>
            <span className="block font-semibold">Private PodClub</span>
            <span className="mt-1 block text-ink-soft">
              Only invited members can discover and join this club.
            </span>
          </span>
        </label>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || !form.name.trim()}>
            {busy ? "Creating..." : "Create club"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
