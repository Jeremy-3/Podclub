import { useEffect, useState } from "react";
import { createInvite, deleteInvite, listInvites } from "../../api/invites";
import Button from "../common/Button";
import ConfirmDialog from "../common/ConfirmDialog";
import EmptyState from "../common/EmptyState";
import Input from "../common/Input";
import Spinner from "../common/Spinner";
import { useClubContext } from "../../hooks/useStudioContext";
import { useToast } from "../../hooks/useToast";

function getData(response) {
  return Array.isArray(response.data) ? response.data : [];
}

function getInvite(response) {
  return response.data ?? response;
}

export default function InvitePanel() {
  const { club } = useClubContext();
  const { toast } = useToast();
  const [panel, setPanel] = useState({
    email: "",
    invites: [],
    loading: true,
    busy: false,
    error: "",
    created: null,
    revokeTarget: null,
  });

  useEffect(() => {
    let active = true;
    setPanel((current) => ({ ...current, loading: true, error: "" }));
    listInvites(club.id, { page: 1, limit: 100 })
      .then((response) => {
        if (active) {
          setPanel((current) => ({
            ...current,
            invites: getData(response),
            loading: false,
          }));
        }
      })
      .catch((requestError) => {
        if (active) {
          setPanel((current) => ({
            ...current,
            loading: false,
            error: requestError.message || "Could not load club invitations.",
          }));
        }
      });
    return () => {
      active = false;
    };
  }, [club.id]);

  const create = async (event) => {
    event.preventDefault();
    setPanel((current) => ({ ...current, busy: true, error: "" }));
    try {
      const response = await createInvite({
        podclub_id: club.id,
        email: panel.email.trim(),
      });
      const invite = getInvite(response);
      setPanel((current) => ({
        ...current,
        email: "",
        busy: false,
        created: invite,
        invites: [invite, ...current.invites],
      }));
    } catch (requestError) {
      setPanel((current) => ({
        ...current,
        busy: false,
        error: requestError.message || "Could not create this invitation.",
      }));
    }
  };

  const revoke = async () => {
    const target = panel.revokeTarget;
    if (!target) return;
    setPanel((current) => ({ ...current, busy: true, error: "" }));
    try {
      await deleteInvite(target.uid);
      setPanel((current) => ({
        ...current,
        invites: current.invites.filter((invite) => invite.uid !== target.uid),
        revokeTarget: null,
        busy: false,
      }));
      toast("Invitation revoked.");
    } catch (requestError) {
      setPanel((current) => ({
        ...current,
        busy: false,
        error: requestError.message || "Could not revoke this invitation.",
      }));
    }
  };

  const link = panel.created
    ? `${window.location.origin}/invite/${panel.created.token}`
    : "";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast("Invite link copied.");
    } catch {
      toast("Could not copy the invite link.", { tone: "error" });
    }
  };

  return (
    <section className="mt-7 border-t border-line pt-6">
      <h3 className="font-display text-xl font-bold">Invitations</h3>
      <form className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={create}>
        <Input
          id="invite-email"
          label="Invite by email"
          type="email"
          value={panel.email}
          onChange={(event) => setPanel((current) => ({ ...current, email: event.target.value }))}
          required
          autoComplete="email"
          className="min-w-0"
        />
        <Button type="submit" disabled={panel.busy || !panel.email.trim()}>
          {panel.busy ? "Working..." : "Create invite"}
        </Button>
      </form>
      {panel.error && <p className="mt-3 text-sm text-[#9b3828]" role="alert">{panel.error}</p>}
      {panel.created && (
        <div className="mt-4 rounded-2xl border border-tangerine/30 bg-tangerine/10 p-4">
          <p className="text-sm font-semibold">Invite created</p>
          <p className="mt-1 break-all text-sm text-ink-soft">{link}</p>
          <p className="mt-2 text-sm">only {panel.created.email} can accept this invite</p>
          <p className="mt-1 text-xs text-ink-soft">
            Expires {new Date(panel.created.expires_at).toLocaleString()}
          </p>
          <Button variant="secondary" className="mt-3" onClick={copyLink}>
            Copy link
          </Button>
        </div>
      )}
      <div className="mt-5">
        <h4 className="text-sm font-semibold">Active invites</h4>
        {panel.loading ? (
          <Spinner label="Loading invites..." />
        ) : panel.invites.length ? (
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
            {panel.invites.map((invite) => (
              <li key={invite.uid} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="break-all font-semibold">{invite.email}</p>
                  <p className="mt-1 text-xs text-ink-soft">
                    Expires {new Date(invite.expires_at).toLocaleString()}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  className="!px-4 !py-2 text-sm"
                  disabled={panel.busy}
                  onClick={() => setPanel((current) => ({ ...current, revokeTarget: invite }))}
                >
                  Revoke
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            className="mt-3"
            title="No invitations yet"
            description="Create an invite for a specific email address."
          />
        )}
      </div>
      <ConfirmDialog
        open={Boolean(panel.revokeTarget)}
        onClose={() => setPanel((current) => ({ ...current, revokeTarget: null }))}
        onConfirm={revoke}
        title="Revoke invitation?"
        confirmLabel="Revoke invite"
        busy={panel.busy}
      >
        {panel.revokeTarget && (
          <p>This invitation for {panel.revokeTarget.email} will no longer work.</p>
        )}
      </ConfirmDialog>
    </section>
  );
}
