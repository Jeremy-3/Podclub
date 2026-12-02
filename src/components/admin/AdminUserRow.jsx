import Button from "../common/Button";
import Can from "../common/Can";

function userStatus(user) {
  if (user.banned_at) return "Suspended";
  return user.is_active ? "Active" : "Disabled";
}

export default function AdminUserRow({
  user,
  manageable,
  isSelf,
  busy,
  onEdit,
  onToggleBan,
}) {
  return (
    <tr className="hover:bg-paper/60">
      <td className="px-5 py-4 font-semibold sm:px-7">{user.username}</td>
      <td className="px-5 py-4 text-ink-soft">{user.email}</td>
      <td className="px-5 py-4 capitalize">{user.role?.name || "Unassigned"}</td>
      <td className="px-5 py-4">{userStatus(user)}</td>
      <td className="px-5 py-4">
        <div className="flex flex-wrap gap-2">
          {manageable && (
            <Can perm="user.update">
              <Button
                variant="secondary"
                className="min-h-9 px-3 py-2 text-xs"
                onClick={onEdit}
                disabled={busy}
              >
                Edit
              </Button>
            </Can>
          )}
          {manageable && (
            <Can perm={user.banned_at ? "user.unban" : "user.ban"}>
              <Button
                variant={user.banned_at ? "secondary" : "danger"}
                className="min-h-9 px-3 py-2 text-xs"
                onClick={onToggleBan}
                disabled={busy}
              >
                {busy ? "Saving..." : user.banned_at ? "Restore access" : "Suspend"}
              </Button>
            </Can>
          )}
          {!manageable && (
            <span className="text-xs text-ink-soft">
              {isSelf ? "You" : "Protected account"}
            </span>
          )}
        </div>
      </td>
    </tr>
  );
}
