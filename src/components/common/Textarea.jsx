import { forwardRef } from "react";

const Textarea = forwardRef(function Textarea(
  {
    id,
    label,
    error,
    helperText,
    className = "",
    ...props
  },
  ref
) {
  const hintId = id ? `${id}-hint` : undefined;
  const errorId = id ? `${id}-error` : undefined;

  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-2 block text-sm font-semibold">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={[helperText && hintId, error && errorId]
          .filter(Boolean)
          .join(" ") || undefined}
        className={`field-control min-h-28 resize-y ${error ? "border-[#9b3828]" : ""} ${className}`}
        {...props}
      />
      {helperText && <p id={hintId} className="mt-2 text-xs text-ink-soft">{helperText}</p>}
      {error && <p id={errorId} className="mt-2 text-sm text-[#9b3828]">{error}</p>}
    </div>
  );
});

export default Textarea;
