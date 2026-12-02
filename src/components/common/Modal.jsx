import { useEffect, useRef } from "react";
import Button from "./Button";

export default function Modal({
  open,
  onClose,
  title,
  children,
  placement = "center",
  panelClassName = "",
}) {
  const dialogRef = useRef(null);
  const titleId = title ? `dialog-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined;

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    const focusable = () => dialog?.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    focusable()?.[0]?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
      if (event.key !== "Tab") return;
      const items = Array.from(focusable() || []);
      if (!items.length) {
        event.preventDefault();
        dialog?.focus();
      } else if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === items[items.length - 1]) {
        event.preventDefault();
        items[0].focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const alignment = placement === "right"
    ? "justify-end"
    : placement === "left"
      ? "justify-start"
      : "items-center justify-center";

  return (
    <div
      className={`fixed inset-0 z-50 flex bg-ink/50 p-4 ${alignment}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`surface-card max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto p-6 ${placement === "right" ? "h-full max-w-md rounded-l-3xl rounded-r-none" : ""} ${panelClassName}`}
      >
        <header className="mb-5 flex items-start justify-between gap-4">
          {title && <h2 id={titleId} className="font-display text-2xl font-bold">{title}</h2>}
          <Button variant="ghost" onClick={onClose} aria-label="Close dialog" className="px-3 py-2">
            <span aria-hidden="true">×</span>
          </Button>
        </header>
        {children}
      </section>
    </div>
  );
}
