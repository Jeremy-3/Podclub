import { useCallback, useState } from "react";
import { createReport } from "../../api/reports";
import Button from "../common/Button";
import Modal from "../common/Modal";
import Textarea from "../common/Textarea";
import { useToast } from "../../hooks/useToast";

export default function ReportMessageModal({
  open,
  onClose,
  message,
  podclubId,
}) {
  const { toast } = useToast();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await createReport({
        reported_user_id: message.sender?.id ?? message.sender_id ?? null,
        message_id: message.id,
        podclub_id: podclubId,
        reason: reason.trim(),
      });
      toast("Your report was submitted.");
      onClose();
      setReason("");
    } catch (requestError) {
      setError(requestError.message || "Could not submit this report.");
    } finally {
      setBusy(false);
    }
  };

  const handleClose = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);

  return (
    <Modal open={open} onClose={handleClose} title="Report this message">
      <form className="space-y-5" onSubmit={handleSubmit}>
        <p className="text-sm leading-6 text-ink-soft">
          Tell the club moderators why this message should be reviewed.
        </p>
        {error && <p className="text-sm text-[#9b3828]" role="alert">{error}</p>}
        <Textarea
          id="message-report-reason"
          label="Reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          rows={4}
          maxLength={1000}
          required
          disabled={busy}
        />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleClose} disabled={busy}>Cancel</Button>
          <Button type="submit" disabled={busy || !reason.trim()}>
            {busy ? "Submitting..." : "Submit report"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
