import { useEffect, useState } from "react";
import { uploadMediaFile } from "../../api/uploads";
import { readAudioDuration } from "../../utils/audioMetadata";
import Button from "../common/Button";
import Input from "../common/Input";
import Modal from "../common/Modal";
import Select from "../common/Select";
import Textarea from "../common/Textarea";

export default function EpisodeFormModal({
  open,
  onClose,
  onSave,
  episode,
  podcasts,
  defaultPodcastId,
  club,
}) {
  const [form, setForm] = useState({
    podcastId: "",
    title: "",
    description: "",
    audioUrl: "",
    duration: 0,
    audioFileName: "",
    isActive: true,
  });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      podcastId: episode?.podcast_id
        ?? (podcasts.some((podcast) => String(podcast.id) === String(defaultPodcastId))
          ? defaultPodcastId
          : podcasts[0]?.id ?? ""),
      title: episode?.title ?? "",
      description: episode?.description ?? "",
      audioUrl: episode?.audio_url ?? "",
      duration: episode?.duration ?? 0,
      audioFileName: "",
      isActive: episode?.is_active ?? true,
    });
    setError("");
  }, [
    open,
    episode?.uid,
    episode?.podcast_id,
    episode?.title,
    episode?.description,
    episode?.audio_url,
    episode?.duration,
    episode?.is_active,
    podcasts,
    defaultPodcastId,
  ]);

  const handleAudioChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy("upload");
    try {
      const duration = await readAudioDuration(file);
      if (duration > 21600) {
        throw new Error("Episode audio must be six hours or less.");
      }
      const audioUrl = await uploadMediaFile(file, {
        kind: "audio",
        podclubId: club.id,
      });
      setForm((current) => ({
        ...current,
        audioUrl,
        duration,
        audioFileName: file.name,
      }));
    } catch (requestError) {
      setError(requestError.message || "Could not upload this audio file.");
    } finally {
      setBusy("");
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.audioUrl || !form.duration) {
      setError("Upload an audio file before saving the episode.");
      return;
    }
    if (!episode && !form.podcastId) {
      setError("Choose a podcast for this episode.");
      return;
    }
    setError("");
    setBusy("save");
    try {
      await onSave({
        podcast_id: Number(form.podcastId),
        title: form.title.trim(),
        description: form.description.trim() || null,
        audio_url: form.audioUrl,
        duration: Number(form.duration),
        is_active: form.isActive,
      });
      onClose();
    } catch (requestError) {
      setError(requestError.message || "Could not save this episode.");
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
      title={episode ? "Edit episode" : "Add an episode"}
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        {error && <p className="text-sm text-[#9b3828]" role="alert">{error}</p>}
        {episode ? (
          <div className="rounded-xl bg-paper p-3 text-sm">
            <span className="font-semibold">Podcast: </span>
            {episode.podcast?.title || "Current podcast"}
          </div>
        ) : (
          <Select
            id="episode-podcast"
            label="Podcast"
            value={form.podcastId}
            onChange={(event) => setForm((current) => ({ ...current, podcastId: event.target.value }))}
            required
            disabled={Boolean(busy)}
          >
            <option value="">Choose a podcast</option>
            {podcasts.map((podcast) => (
              <option key={podcast.id} value={podcast.id}>{podcast.title}</option>
            ))}
          </Select>
        )}
        <Input
          id="episode-title"
          label="Episode title"
          value={form.title}
          onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          maxLength={200}
          required
          disabled={Boolean(busy)}
        />
        <Textarea
          id="episode-description"
          label="Description"
          value={form.description}
          onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          rows={4}
          disabled={Boolean(busy)}
        />
        <div>
          <Input
            id="episode-audio"
            label={episode ? "Replace audio (optional)" : "Episode audio"}
            type="file"
            accept=".mp3,.m4a,.wav,.ogg,audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg"
            onChange={handleAudioChange}
            disabled={busy !== ""}
            className="file:mr-3 file:rounded-full file:border-0 file:bg-plum file:px-4 file:py-2 file:font-semibold file:text-white"
          />
          {form.audioFileName && (
            <p className="mt-2 text-sm text-ink-soft">
              {form.audioFileName} · {Math.floor(form.duration / 60)} min {form.duration % 60} sec
            </p>
          )}
          {!form.audioFileName && form.audioUrl && (
            <p className="mt-2 text-sm text-ink-soft">
              Existing audio · {Math.floor(form.duration / 60)} min {form.duration % 60} sec
            </p>
          )}
          {busy === "upload" && (
            <p className="mt-2 text-sm text-ink-soft" role="status">Reading and uploading audio...</p>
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
          Episode is active
        </label>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleClose} disabled={Boolean(busy)}>Cancel</Button>
          <Button type="submit" disabled={busy !== "" || !form.title.trim()}>
            {busy === "save" ? "Saving..." : "Save episode"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
