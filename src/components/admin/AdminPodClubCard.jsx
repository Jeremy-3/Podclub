import Button from "../common/Button";
import Can from "../common/Can";

export default function AdminPodClubCard({ club, busy, onEdit, onDelete }) {
  return (
    <article className="flex flex-wrap items-start justify-between gap-5 p-5 sm:p-6">
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold">{club.name}</h3>
        <p className="mt-1 text-xs text-ink-soft">
          Hosted by {club.owner?.username || "Unknown"} · {club.member_count ?? 0} members
          {club.is_private ? " · Private" : " · Public"}
          {!club.is_active && " · Inactive"}
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-ink-soft">
          {club.description || "No description yet."}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Can perm="club.update">
          <Button
            variant="secondary"
            className="min-h-9 px-3 py-2 text-xs"
            onClick={onEdit}
            disabled={busy}
          >
            Edit
          </Button>
        </Can>
        <Can perm="club.delete">
          <Button
            variant="danger"
            className="min-h-9 px-3 py-2 text-xs"
            onClick={onDelete}
            disabled={busy}
          >
            Delete
          </Button>
        </Can>
      </div>
    </article>
  );
}
