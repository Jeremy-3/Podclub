const variants = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "rounded-full px-4 py-3 font-semibold text-ink-soft transition hover:bg-cream hover:text-ink",
  danger: "inline-flex min-h-11 items-center justify-center rounded-full bg-[#9b3828] px-5 py-3 font-semibold text-white transition hover:bg-[#7f2c20]",
};

export default function Button({
  variant = "primary",
  type = "button",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`${variants[variant] || variants.primary} min-h-11 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
