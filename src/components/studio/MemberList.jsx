import Button from "../common/Button";
import Can from "../common/Can";
import EmptyState from "../common/EmptyState";
import RoleChip from "../common/RoleChip";

export default function MemberList({
  club,
  access,
  members,
  bans,
  onRoleChange,
  onRemove,
  onBan,
  onUnban,
  busyUid,
}) {
  if (!members.length) {
    return (
      <EmptyState
        title="No members found"
        description="Members who join this PodClub will appear here."
      />
    );
  }

  const bannedIds = new Set(bans.map((ban) => ban.user_id));
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line">
      {members.map((member) => {
        const isOwner = member.user_id === club.owner_id;
        const isBanned = bannedIds.has(member.user_id);
        const nextRole = member.role === "club_moderator" ? "club_member" : "club_moderator";
        return (
          <li key={member.uid} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-plum/15 font-bold text-plum" aria-hidden="true">
                {(member.user?.username || "?").slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {member.user?.username || "PodClub member"}
                  {isOwner && <span className="ml-2 text-xs text-ink-soft">(owner)</span>}
                </p>
                {member.user?.email && (
                  <p className="truncate text-xs text-ink-soft">{member.user.email}</p>
                )}
              </div>
              <RoleChip role={member.role} />
              {isBanned && <span className="rounded-full bg-[#9b3828]/10 px-2 py-1 text-xs text-[#9b3828]">Banned</span>}
            </div>
            {!isOwner && (
              <div className="flex flex-wrap items-center gap-2">
                <Can perm="member.set_role" club={access}>
                  <Button
                    variant="secondary"
                    className="!px-3 !py-2 text-xs"
                    disabled={busyUid === member.uid}
                    onClick={() => onRoleChange(member, nextRole)}
                  >
                    {nextRole === "club_moderator" ? "Promote" : "Demote"}
                  </Button>
                </Can>
                <Can perm="member.remove" club={access}>
                  <Button
                    variant="secondary"
                    className="!px-3 !py-2 text-xs"
                    disabled={busyUid === member.uid}
                    onClick={() => onRemove(member)}
                  >
                    Remove
                  </Button>
                </Can>
                {isBanned ? (
                  <Can perm="member.unban" club={access}>
                    <Button
                      variant="secondary"
                      className="!px-3 !py-2 text-xs"
                      disabled={busyUid === member.uid}
                      onClick={() => onUnban(member)}
                    >
                      Unban
                    </Button>
                  </Can>
                ) : (
                  <Can perm="member.ban" club={access}>
                    <Button
                      variant="danger"
                      className="!px-3 !py-2 text-xs"
                      disabled={busyUid === member.uid}
                      onClick={() => onBan(member)}
                    >
                      Ban
                    </Button>
                  </Can>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
