export default function Spinner({ label = "Loading", fullPage = false, className = "" }) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`flex items-center justify-center gap-3 ${fullPage ? "min-h-[40vh]" : "py-8"} ${className}`}
    >
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-tangerine motion-reduce:animate-none" />
      <span className="text-sm text-ink-soft">{label}</span>
    </div>
  );
}
