import { useState } from "react";
import Button from "../common/Button";
import Textarea from "../common/Textarea";

export default function MessageEditForm({ message, onSave, onCancel }) {
  const [body, setBody] = useState(message.body || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSave(message, body.trim());
    } catch (requestError) {
      setError(requestError.message || "Could not update this message.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className="ml-auto w-full max-w-[92%] rounded-2xl border border-tangerine/30 bg-tangerine/10 p-4 sm:max-w-[82%]"
      onSubmit={handleSubmit}
    >
      {error && <p className="mb-3 text-sm text-[#9b3828]" role="alert">{error}</p>}
      <Textarea
        id={`edit-message-${message.uid}`}
        label="Edit your message"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={3}
        maxLength={4000}
        disabled={busy}
        autoFocus
      />
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving..." : "Save edit"}
        </Button>
      </div>
    </form>
  );
}
