import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPodClubBan, deletePodClubBan, listPodClubBans } from "../../api/podclubBans";
import { listPodClubMembers, removePodClubMember, updatePodClubMemberRole } from "../../api/podclubMembers";
import Button from "../common/Button";
import Can from "../common/Can";
import ConfirmDialog from "../common/ConfirmDialog";
import Spinner from "../common/Spinner";
import AddMemberPanel from "./AddMemberPanel";
import MemberList from "./MemberList";
import { useAuth } from "../../hooks/useAuth";
import { useClubAccess } from "../../hooks/useClubAccess";
import { useClubContext } from "../../hooks/useStudioContext";
import { useToast } from "../../hooks/useToast";

export default function MembersTab() {
  const { club, access } = useClubContext();
  const { user } = useAuth();
  const { refreshClubAccess, clearClubAccess } = useClubAccess();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState({ members: [], bans: [], loading: true, error: "" });
  const [busyUid, setBusyUid] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);
  const canRead = access.permissions.includes("member.read");
  const canManageBans = access.permissions.includes("member.ban");

  const refresh = useCallback(async () => {
    if (!canRead) {
      setData((current) => ({ ...current, loading: false, error: "You do not have permission to view members." }));
      return;
    }
    setData((current) => ({ ...current, loading: true, error: "" }));
    try {
      const requests = [listPodClubMembers(club.id, { page: 1, limit: 100 })];
      if (canManageBans) requests.push(listPodClubBans(club.uid));
      const [membersResponse, bansResponse] = await Promise.all(requests);
      setData({
        members: Array.isArray(membersResponse.data) ? membersResponse.data : [],
        bans: Array.isArray(bansResponse?.data) ? bansResponse.data : [],
        loading: false,
        error: "",
      });
    } catch (requestError) {
      toast(requestError.message || "Could not load PodClub members.", { tone: "error" });
      setData((current) => ({
        ...current,
        loading: false,
        error: requestError.message || "Could not load PodClub members.",
      }));
    }
  }, [canRead, canManageBans, club.id, club.uid, toast]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleRoleChange = async (member, role) => {
    setBusyUid(member.uid || String(member.user_id));
    try {
      await updatePodClubMemberRole(member.uid, role);
      await refreshClubAccess(club.uid);
      await refresh();
      toast(`Member role changed to ${role.replace("club_", "")}.`);
    } catch (requestError) {
      toast(requestError.message || "Could not change this member's role.", { tone: "error" });
    } finally {
      setBusyUid("");
    }
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    const { type, member } = confirmAction;
    setBusyUid(member.uid || String(member.user_id));
    try {
      if (type === "remove") {
        await removePodClubMember(member.uid);
        if (member.user_id === user.id) {
          clearClubAccess(club.uid);
          setConfirmAction(null);
          navigate("/app", { replace: true });
          return;
        }
      } else if (type === "ban") {
        await createPodClubBan(club.uid, { user_id: member.user_id });
      } else {
        await deletePodClubBan(club.uid, member.user_id);
      }
      await refresh();
      toast(type === "remove" ? "Member removed." : type === "ban" ? "Member banned." : "Member unbanned.");
    } catch (requestError) {
      toast(requestError.message || "Could not complete this member action.", { tone: "error" });
    } finally {
      setBusyUid("");
      setConfirmAction(null);
    }
  };

  const existingIds = new Set(data.members.map((member) => member.user_id));
  const memberIds = new Set(data.members.map((member) => member.user_id));
  const unattachedBans = data.bans.filter((ban) => !memberIds.has(ban.user_id));

  return (
    <section className="surface-card space-y-6 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">The people in this room</p>
          <h3 className="mt-2 font-display text-2xl font-bold">Members</h3>
        </div>
        <Button variant="secondary" onClick={() => refresh()} disabled={data.loading}>
          Refresh
        </Button>
      </div>
      <Can
        perm="member.read"
        club={access}
        fallback={<p className="text-sm text-ink-soft">You do not have permission to view members.</p>}
      >
        {data.loading ? (
          <Spinner label="Loading members..." />
        ) : data.error ? (
          <div className="rounded-xl border border-[#9b3828]/30 bg-[#9b3828]/10 p-4 text-sm text-[#9b3828]" role="alert">
            <p>{data.error}</p>
            <Button className="mt-3" variant="secondary" onClick={() => refresh()}>
              Try again
            </Button>
          </div>
        ) : (
          <MemberList
            club={club}
            access={access}
            members={data.members}
            bans={data.bans}
            busyUid={busyUid}
            onRoleChange={handleRoleChange}
            onRemove={(member) => setConfirmAction({ type: "remove", member })}
            onBan={(member) => setConfirmAction({ type: "ban", member })}
            onUnban={(member) => setConfirmAction({ type: "unban", member })}
          />
        )}
      </Can>
      <Can perm="member.invite" club={access}>
        <AddMemberPanel
          club={club}
          existingIds={existingIds}
          onAdded={async () => {
            await refresh();
            toast("Member added to the PodClub.");
          }}
        />
      </Can>
      <Can perm="member.ban" club={access}>
        <BannedMembers
          access={access}
          bans={unattachedBans}
          onUnban={(ban) => setConfirmAction({
            type: "unban",
            member: {
              user_id: ban.user_id,
              user: { username: `User ${ban.user_id}` },
            },
          })}
        />
      </Can>
      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
        title={confirmAction?.type === "remove" ? "Remove this member?" : confirmAction?.type === "ban" ? "Ban this member?" : "Unban this member?"}
        confirmLabel={confirmAction?.type === "remove" ? "Remove member" : confirmAction?.type === "ban" ? "Ban member" : "Unban member"}
        busy={Boolean(busyUid)}
      >
        {confirmAction && (
          <p>
            {confirmAction.type === "remove"
              ? `Remove ${confirmAction.member.user?.username || "this member"} from the PodClub?`
              : confirmAction.type === "ban"
                ? `Prevent ${confirmAction.member.user?.username || "this member"} from joining this PodClub?`
                : `Allow ${confirmAction.member.user?.username || "this member"} to join this PodClub again?`}
          </p>
        )}
      </ConfirmDialog>
    </section>
  );
}

function BannedMembers({ access, bans, onUnban }) {
  if (!bans.length) return null;
  return (
    <div>
      <h4 className="font-semibold">Banned accounts</h4>
      <ul className="mt-2 divide-y divide-line rounded-2xl border border-line">
        {bans.map((ban) => (
          <li key={ban.uid} className="flex flex-wrap items-center justify-between gap-3 p-3 text-sm">
            <span>User ID {ban.user_id}{ban.reason ? ` - ${ban.reason}` : ""}</span>
            <Can perm="member.unban" club={access}>
              <Button
                variant="secondary"
                className="!px-3 !py-2 text-xs"
                onClick={() => onUnban(ban)}
              >
                Unban
              </Button>
            </Can>
          </li>
        ))}
      </ul>
    </div>
  );
}
