export default function Avatar({ src, name = "Member", size = "md", className = "" }) {
  const sizes = { sm: "h-9 w-9 text-xs", md: "h-11 w-11 text-sm", lg: "h-16 w-16 text-lg" };
  const displayName = String(name || "Member");
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return src ? (
    <img
      src={src}
      alt={`${displayName}'s avatar`}
      className={`${sizes[size] || sizes.md} rounded-full object-cover ${className}`}
    />
  ) : (
    <span
      aria-label={displayName}
      className={`${sizes[size] || sizes.md} grid shrink-0 place-items-center rounded-full bg-plum/10 font-bold text-plum ${className}`}
    >
      {initials || "?"}
    </span>
  );
}
