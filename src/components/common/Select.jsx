export default function Select({
  id,
  label,
  error,
  options = [],
  children,
  className = "",
  ...props
}) {
  const errorId = id ? `${id}-error` : undefined;

  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-2 block text-sm font-semibold">
          {label}
        </label>
      )}
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`field-control min-h-11 ${error ? "border-[#9b3828]" : ""} ${className}`}
        {...props}
      >
        {children || options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p id={errorId} className="mt-2 text-sm text-[#9b3828]">{error}</p>}
    </div>
  );
}
