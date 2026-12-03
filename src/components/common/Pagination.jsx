import Button from "./Button";

export default function Pagination({ page, total, limit, onPageChange, disabled = false }) {
  const pageCount = Math.max(1, Math.ceil(total / limit));

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-ink-soft">
        Page {page} of {pageCount} · {total} items
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          disabled={disabled || page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
