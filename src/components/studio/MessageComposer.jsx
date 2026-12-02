import { useRef, useState } from "react";
import Button from "../common/Button";
import Input from "../common/Input";
import Textarea from "../common/Textarea";

export default function MessageComposer({
  onSend,
  replyTo,
  onCancelReply,
}) {
  const [draft, setDraft] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (busy || (!draft.trim() && !imageFile)) return;
    setError("");
    setBusy(true);
    try {
      await onSend({ body: draft, imageFile, parent: replyTo });
      setDraft("");
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onCancelReply();
      textareaRef.current?.focus();
    } catch (requestError) {
      setError(requestError.message || "Could not send this message.");
      textareaRef.current?.focus();
    } finally {
      setBusy(false);
    }
  };

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter"
      && !event.shiftKey
      && !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <form className="surface-card space-y-3 p-4 sm:p-5" onSubmit={handleSubmit}>
      {replyTo && (
        <div className="flex items-start justify-between gap-3 rounded-xl bg-paper px-3 py-2">
          <div className="min-w-0 text-xs text-ink-soft">
            <p className="font-semibold">Replying to {replyTo.sender?.username || "club member"}</p>
            <p className="mt-1 truncate">{replyTo.body || "Message content unavailable"}</p>
          </div>
          <Button
            variant="ghost"
            className="shrink-0 px-3 py-1"
            onClick={onCancelReply}
            aria-label="Cancel reply"
          >
            ×
          </Button>
        </div>
      )}
      {error && <p className="text-sm text-[#9b3828]" role="alert">{error}</p>}
      <Textarea
        ref={textareaRef}
        id="club-message-composer"
        label="Write a message"
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          if (error) setError("");
        }}
        onKeyDown={handleKeyDown}
        rows={3}
        maxLength={4000}
        placeholder="Share a thought with your club..."
        disabled={busy}
      />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Input
            ref={fileInputRef}
            id="club-message-image"
            label="Attach an image"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={(event) => {
              setImageFile(event.target.files?.[0] ?? null);
              if (error) setError("");
            }}
            disabled={busy}
            className="file:mr-3 file:rounded-full file:border-0 file:bg-plum file:px-4 file:py-2 file:font-semibold file:text-white"
          />
          {imageFile && (
            <p className="mt-1 flex items-center gap-2 text-xs text-ink-soft">
              <span className="truncate">{imageFile.name}</span>
              <Button
                variant="ghost"
                className="px-2 py-1"
                onClick={() => {
                  setImageFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                aria-label="Remove attached image"
                disabled={busy}
              >
                Remove
              </Button>
            </p>
          )}
        </div>
        <Button type="submit" disabled={busy || (!draft.trim() && !imageFile)}>
          {busy ? "Sending..." : "Send"}
        </Button>
      </div>
      <p className="text-xs text-ink-soft">
        Enter to send, Shift+Enter for a new line
      </p>
    </form>
  );
}
