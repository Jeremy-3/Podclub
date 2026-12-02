import { useEffect, useState } from "react";
import { uploadMediaFile } from "../../api/uploads";
import Button from "../common/Button";
import Can from "../common/Can";
import Input from "../common/Input";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";

export default function PodcastFormModal({
  open,
  onClose,
  onSave,
  podcast,
  club,
  access,
}) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    coverUrl: "",
    isActive: true,
  });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      title: podcast?.title ?? "",
      description: podcast?.description ?? "",
      coverUrl: podcast?.cover_url ?? "",
      isActive: podcast?.is_active ?? true,
    });
    setError("");
  }, [
    open,
    podcast?.uid,
    podcast?.title,
    podcast?.description,
    podcast?.cover_url,
    podcast?.is_active,
  ]);

  const handleCoverChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy("upload");
    try {
      const coverUrl = await uploadMediaFile(file, {
        kind: "club_cover",
        podclubId: club.id,
      });
      setForm((current) => ({ ...current, coverUrl }));
    } catch (requestError) {
      setError(requestError.message || "Could not upload the podcast cover.");
    } finally {
      setBusy("");
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy("save");
    try {
      await onSave({
        title: form.title.trim(),
        description: form.description.trim() || null,
        cover_url: form.coverUrl || null,
        is_active: form.isActive,
      });
      onClose();
    } catch (requestError) {
      setError(requestError.message || "Could not save this podcast.");
    } finally {
      setBusy("");
    }
  };

  const handleClose = () => {
    if (busy) return;
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={podcast ? "Edit podcast" : "Create a podcast"}
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        {error && <p className="text-sm text-[#9b3828]" role="alert">{error}</p>}
        <Input
          id="podcast-title"
          label="Title"
          value={form.title}
          onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          maxLength={150}
          required
          disabled={Boolean(busy)}
        />
        <Textarea
          id="podcast-description"
          label="Description"
          value={form.description}
          onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          rows={4}
          disabled={Boolean(busy)}
        />
        <div className="rounded-2xl border border-line p-4">
          <p className="font-semibold">Cover image</p>
          {form.coverUrl && (
            <img
              src={form.coverUrl}
              alt=""
              className="mt-3 h-36 w-full rounded-xl object-cover"
            />
          )}
          <Can
            perm="club.update"
            club={access}
            fallback={
              <p className="mt-2 text-sm text-ink-soft">
                Cover uploads require club settings permission. You can save the podcast without a cover.
              </p>
            }
          >
            <Input
              id="podcast-cover"
              label="Upload cover image"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleCoverChange}
              disabled={busy !== ""}
              className="file:mr-3 file:rounded-full file:border-0 file:bg-plum file:px-4 file:py-2 file:font-semibold file:text-white"
            />
          </Can>
          {busy === "upload" && (
            <p className="mt-2 text-sm text-ink-soft" role="status">Uploading cover...</p>
          )}
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
            className="accent-tangerine"
            disabled={Boolean(busy)}
          />
          Podcast is active
        </label>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleClose} disabled={Boolean(busy)}>Cancel</Button>
          <Button type="submit" disabled={busy !== "" || !form.title.trim()}>
            {busy === "save" ? "Saving..." : "Save podcast"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
