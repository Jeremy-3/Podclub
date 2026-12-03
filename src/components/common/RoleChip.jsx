const labels = {
  super_admin: "Super admin",
  admin: "Admin",
  club_owner: "Owner",
  club_moderator: "Moderator",
  club_member: "Member",
};

export default function RoleChip({ role, className = "" }) {
  const label = labels[role] || String(role || "Member").replace(/_/g, " ");
  return (
    <span className={`inline-flex min-h-7 items-center rounded-full bg-plum/10 px-3 py-1 text-xs font-semibold capitalize text-plum ${className}`}>
      {label}
    </span>
  );
}
