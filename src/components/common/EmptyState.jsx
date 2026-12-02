export default function EmptyState({ title, description, action, className = "" }) {
  return (
    <section className={`rounded-2xl border border-dashed border-line px-6 py-10 text-center ${className}`}>
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {description && <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-soft">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </section>
  );
}
