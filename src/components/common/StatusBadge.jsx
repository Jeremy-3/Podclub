const statusTones = {
  active: "bg-[#e6eddf] text-[#465437]",
  approved: "bg-[#e6eddf] text-[#465437]",
  resolved: "bg-[#e6eddf] text-[#465437]",
  pending: "bg-[#fbebd9] text-[#805019]",
  reviewed: "bg-[#eee5ed] text-plum",
  banned: "bg-[#fbe6df] text-[#8d351f]",
  inactive: "bg-line/60 text-ink-soft",
};

export default function StatusBadge({ status, className = "" }) {
  const label = String(status || "unknown").replace(/_/g, " ");
  const tone = statusTones[String(status).toLowerCase()] || "bg-line/60 text-ink-soft";
  return (
    <span className={`inline-flex min-h-7 items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${tone} ${className}`}>
      {label}
    </span>
  );
}
