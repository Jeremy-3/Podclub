import { useEffect, useState } from "react";
import Button from "./Button";
import Input from "./Input";
import Modal from "./Modal";

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  confirmLabel = "Confirm",
  confirmationText,
  children,
  busy = false,
}) {
  const [typedValue, setTypedValue] = useState("");

  useEffect(() => {
    if (open) setTypedValue("");
  }, [open]);

  const canConfirm = !confirmationText || typedValue === confirmationText;

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-5">
        {children && <div className="text-sm leading-6 text-ink-soft">{children}</div>}
        {confirmationText && (
          <Input
            id="confirm-text"
            label={`Type “${confirmationText}” to confirm`}
            value={typedValue}
            onChange={(event) => setTypedValue(event.target.value)}
            autoComplete="off"
          />
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            variant="danger"
            disabled={!canConfirm || busy}
            onClick={onConfirm}
          >
            {busy ? "Working…" : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
