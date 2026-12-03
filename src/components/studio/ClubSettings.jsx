import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deletePodClub, updatePodClub } from "../../api/podclubs";
import { listPodClubMembers, removePodClubMember } from "../../api/podclubMembers";
import Button from "../common/Button";
import Can from "../common/Can";
import ConfirmDialog from "../common/ConfirmDialog";
import Input from "../common/Input";
import Textarea from "../common/Textarea";
import InvitePanel from "./InvitePanel";
import ClubCoverField from "./ClubCoverField";
import { useAuth } from "../../hooks/useAuth";
import { useClubAccess } from "../../hooks/useClubAccess";
import { useClubContext, useStudioContext } from "../../hooks/useStudioContext";
import { useToast } from "../../hooks/useToast";

export default function ClubSettings() {
  const { club, access } = useClubContext();
  const { user } = useAuth();
  const { removeClub, upsertClub } = useStudioContext();
  const { clearClubAccess } = useClubAccess();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: club.name,
    description: club.description || "",
    isPrivate: Boolean(club.is_private),
    coverUrl: club.cover_url || "",
  });
  const [busy, setBusy] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmAction, setConfirmAction] = useState("");
  const [membership, setMembership] = useState(undefined);
  const [membershipError, setMembershipError] = useState("");

  useEffect(() => {
    setForm({
      name: club.name,
      description: club.description || "",
      isPrivate: Boolean(club.is_private),
      coverUrl: club.cover_url || "",
    });
  }, [club.uid, club.name, club.description, club.is_private, club.cover_url]);

  useEffect(() => {
    let active = true;
    setMembership(undefined);
    setMembershipError("");
    listPodClubMembers(club.id, { page: 1, limit: 100 })
      .then((response) => {
        const members = Array.isArray(response.data) ? response.data : [];
        if (active) {
          setMembership(members.find((member) => member.user_id === user.id) ?? null);
        }
      })
      .catch((requestError) => {
        if (active) {
          setMembershipError(requestError.message || "Could not load your club membership.");
        }
      });
    return () => {
      active = false;
    };
  }, [club.id, user.id]);

  const handleSave = async (event) => {
    event.preventDefault();
    setFormError("");
    setBusy("save");
    try {
      const response = await updatePodClub(club.uid, {
        name: form.name.trim(),
        description: form.description.trim() || null,
        is_private: form.isPrivate,
        cover_url: form.coverUrl || null,
      });
      upsertClub(response.data ?? response);
      toast("PodClub settings saved.");
    } catch (requestError) {
      setFormError(requestError.message || "Could not update this PodClub.");
    } finally {
      setBusy("");
    }
  };

  const handleConfirm = async () => {
    const action = confirmAction;
    if (!action) return;
    setBusy(action);
    try {
      if (action === "delete") {
        await deletePodClub(club.uid);
        removeClub(club.uid);
        toast("PodClub deleted.");
      } else if (membership?.uid) {
        await removePodClubMember(membership.uid);
        removeClub(club.uid);
        toast("You left the PodClub.");
      }
      clearClubAccess(club.uid);
      navigate("/app", { replace: true });
    } catch (requestError) {
      toast(requestError.message || "Could not complete this action.", { tone: "error" });
    } finally {
      setBusy("");
      setConfirmAction("");
    }
  };

  const isOwner = club.owner_id === user.id;

  return (
    <div className="surface-card p-5 sm:p-7">
      <h3 className="font-display text-2xl font-bold">Club settings</h3>
      <Can
        perm="club.update"
        club={access}
        fallback={<p className="mt-3 text-sm text-ink-soft">You do not have permission to edit this PodClub.</p>}
      >
        <form className="mt-5 space-y-5" onSubmit={handleSave}>
          {formError && <p className="text-sm text-[#9b3828]" role="alert">{formError}</p>}
          <Input
            id="settings-club-name"
            label="Name"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            required
            maxLength={100}
          />
          <Textarea
            id="settings-club-description"
            label="Description"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            rows={4}
            maxLength={1000}
          />
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.isPrivate}
              onChange={(event) => setForm((current) => ({ ...current, isPrivate: event.target.checked }))}
              className="mt-1 accent-tangerine"
            />
            <span>
              <span className="block font-semibold">Private PodClub</span>
              <span className="mt-1 block text-ink-soft">
                Only invited members can discover and join this club.
              </span>
            </span>
          </label>
          <ClubCoverField
            clubId={club.id}
            coverUrl={form.coverUrl}
            disabled={busy !== ""}
            onUploadStart={() => {
              setFormError("");
              setBusy("cover");
            }}
            onUploadComplete={(coverUrl) => {
              setForm((current) => ({ ...current, coverUrl }));
            }}
            onUploadError={(message) => setFormError(message)}
            onUploadEnd={() => setBusy("")}
          />
          {busy === "cover" && (
            <p className="text-sm text-ink-soft" role="status">Uploading cover...</p>
          )}
          <Button type="submit" disabled={busy !== "" || !form.name.trim()}>
            {busy === "save" ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </Can>

      <Can perm="member.invite" club={access}>
        <InvitePanel />
      </Can>

      <section className="mt-7 border-t border-line pt-6">
        <h4 className="font-display text-xl font-bold">Leave this PodClub</h4>
        {isOwner ? (
          <p className="mt-2 text-sm text-ink-soft">
            The owner cannot leave the PodClub. Transfer ownership or delete the club instead.
          </p>
        ) : membership ? (
          <>
            <p className="mt-2 text-sm text-ink-soft">
              Leaving removes your membership and access to this club.
            </p>
            <Button
              className="mt-4"
              variant="secondary"
              disabled={busy !== ""}
              onClick={() => setConfirmAction("leave")}
            >
              Leave club
            </Button>
          </>
        ) : membershipError ? (
          <p className="mt-2 text-sm text-[#9b3828]" role="alert">{membershipError}</p>
        ) : membership === null ? (
          <p className="mt-2 text-sm text-ink-soft">No active membership was found for this account.</p>
        ) : (
          <p className="mt-2 text-sm text-ink-soft">Checking your membership...</p>
        )}
      </section>

      <Can perm="club.delete" club={access}>
        <section className="mt-7 border-t border-line pt-6">
          <h4 className="font-display text-xl font-bold text-[#9b3828]">Delete PodClub</h4>
          <p className="mt-2 text-sm text-ink-soft">
            Memberships, invites, bans, and messages are deleted. Podcasts and reports are retained but detached from this PodClub.
          </p>
          <Button
            className="mt-4"
            variant="danger"
            disabled={busy !== ""}
            onClick={() => setConfirmAction("delete")}
          >
            Delete club
          </Button>
        </section>
      </Can>
      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction("")}
        onConfirm={handleConfirm}
        title={confirmAction === "delete" ? "Delete this PodClub?" : "Leave this PodClub?"}
        confirmLabel={confirmAction === "delete" ? "Delete PodClub" : "Leave club"}
        confirmationText={confirmAction === "delete" ? club.name : undefined}
        busy={busy !== ""}
      >
        {confirmAction === "delete" ? (
          <p>
            This permanently deletes the PodClub, its memberships, invites, bans,
            and messages. Podcasts and their episodes, plus reports, are retained
            but no longer linked to this PodClub. This action cannot be undone.
          </p>
        ) : (
          <p>You will lose access to this PodClub. You can rejoin only if invited again.</p>
        )}
      </ConfirmDialog>
    </div>
  );
}
