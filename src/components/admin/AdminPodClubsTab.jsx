import { useEffect, useState } from "react";
import {
  createPodClub,
  deletePodClub,
  listPodClubs,
  updatePodClub,
} from "../../api/podclubs";
import Button from "../common/Button";
import Can from "../common/Can";
import ConfirmDialog from "../common/ConfirmDialog";
import EmptyState from "../common/EmptyState";
import Input from "../common/Input";
import Pagination from "../common/Pagination";
import { useToast } from "../../hooks/useToast";
import AdminPodClubCard from "./AdminPodClubCard";
import AdminPodClubFormModal from "./AdminPodClubFormModal";

const PAGE_SIZE = 10;

export default function AdminPodClubsTab({ onChange }) {
  const { toast } = useToast();
  const [listState, setListState] = useState({
    clubs: [],
    total: 0,
    page: 1,
    loading: true,
    error: "",
    busyUid: null,
    reloadKey: 0,
  });
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [dialog, setDialog] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    let active = true;
    setListState((current) => ({ ...current, loading: true, error: "" }));
    listPodClubs({
      page: listState.page,
      limit: PAGE_SIZE,
      search: appliedSearch || undefined,
    })
      .then((response) => {
        if (response?.success === false) {
          throw new Error(response.message || "Could not load PodClubs.");
        }
        if (!Array.isArray(response?.data)) {
          throw new Error("The API returned an invalid PodClub list.");
        }
        if (active) {
          setListState((current) => ({
            ...current,
            clubs: response.data,
            total: Number(response.total ?? response.data.length),
            loading: false,
            error: "",
          }));
        }
      })
      .catch((requestError) => {
        if (active) {
          setListState((current) => ({
            ...current,
            loading: false,
            error: requestError.message || "Could not load PodClubs.",
          }));
        }
      });
    return () => {
      active = false;
    };
  }, [appliedSearch, listState.page, listState.reloadKey]);

  const applySearch = (event) => {
    event.preventDefault();
    setAppliedSearch(search.trim());
    setListState((current) => ({ ...current, page: 1 }));
  };

  const saveClub = async (club, payload) => {
    setListState((current) => ({ ...current, busyUid: club?.uid || "new" }));
    try {
      const response = club
        ? await updatePodClub(club.uid, payload)
        : await createPodClub(payload);
      if (response?.success === false || !response?.data?.uid) {
        throw new Error(response?.message || "The API did not return the saved PodClub.");
      }
      if (club) {
        setListState((current) => ({
          ...current,
          clubs: current.clubs.map((item) =>
            item.uid === club.uid ? response.data : item
          ),
        }));
      } else {
        setSearch("");
        setAppliedSearch("");
        setListState((current) => ({
          ...current,
          page: 1,
          reloadKey: current.reloadKey + 1,
        }));
      }
      onChange?.();
      setDialog(null);
      toast(club ? "PodClub updated." : "PodClub created.");
    } finally {
      setListState((current) => ({ ...current, busyUid: null }));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setListState((current) => ({ ...current, busyUid: deleteTarget.uid }));
    try {
      const response = await deletePodClub(deleteTarget.uid);
      if (response?.success === false) {
        throw new Error(response.message || "Could not delete this PodClub.");
      }
      setListState((current) => ({
        ...current,
        clubs: current.clubs.filter((item) => item.uid !== deleteTarget.uid),
        total: Math.max(0, current.total - 1),
        page: current.clubs.length === 1 && current.page > 1
          ? current.page - 1
          : current.page,
      }));
      setDeleteTarget(null);
      onChange?.();
      toast("PodClub deleted.");
    } catch (requestError) {
      toast(requestError.message || "Could not delete this PodClub.", { tone: "error" });
    } finally {
      setListState((current) => ({ ...current, busyUid: null }));
    }
  };

  return (
    <section className="surface-card overflow-hidden">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-5 py-5 sm:px-7">
        <div>
          <p className="eyebrow">Where people gather</p>
          <h2 className="mt-1 font-display text-2xl font-bold">PodClubs</h2>
        </div>
        <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink-soft">
          {listState.total} total
        </span>
      </header>

      <form
        onSubmit={applySearch}
        className="grid gap-3 border-b border-line bg-cream/70 p-5 sm:grid-cols-[minmax(12rem,1fr)_auto] sm:items-end sm:px-7"
      >
        <Input
          id="admin-podclub-search"
          label="Search PodClubs"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Button type="submit">Search</Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-7">
        <p className="text-sm text-ink-soft">Manage visibility, status, and club details.</p>
        <Can perm="club.create">
          <Button onClick={() => setDialog({ club: null })}>Create PodClub</Button>
        </Can>
      </div>

      {listState.error && (
        <p className="mx-5 mb-4 rounded-xl bg-[#fbe9e3] p-3 text-sm text-[#8d351f]" role="alert">
          {listState.error}
        </p>
      )}
      {listState.loading ? (
        <p className="px-5 py-10 text-center text-sm text-ink-soft" role="status">
          Loading PodClubs...
        </p>
      ) : listState.clubs.length ? (
        <div className="divide-y divide-line">
          {listState.clubs.map((club) => (
            <AdminPodClubCard
              key={club.uid}
              club={club}
              busy={listState.busyUid === club.uid}
              onEdit={() => setDialog({ club })}
              onDelete={() => setDeleteTarget(club)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          className="m-5"
          title="No PodClubs found"
          description="Try another search or create a PodClub."
        />
      )}
      <div className="border-t border-line px-5 py-4 sm:px-7">
        <Pagination
          page={listState.page}
          total={listState.total}
          limit={PAGE_SIZE}
          onPageChange={(page) => setListState((current) => ({ ...current, page }))}
          disabled={listState.loading}
        />
      </div>

      {dialog && (
        <AdminPodClubFormModal
          key={dialog.club?.uid || "create-podclub"}
          club={dialog.club}
          onClose={() => setDialog(null)}
          onSave={saveClub}
        />
      )}
      {deleteTarget && (
        <ConfirmDialog
          open
          title="Delete PodClub?"
          confirmLabel="Delete PodClub"
          confirmationText={deleteTarget.name}
          busy={listState.busyUid === deleteTarget.uid}
          onClose={() => {
            if (listState.busyUid !== deleteTarget.uid) setDeleteTarget(null);
          }}
          onConfirm={confirmDelete}
        >
          This permanently deletes the PodClub, its memberships, invites, bans, and messages. Podcasts and their episodes, plus reports, are retained but no longer linked to this PodClub. This cannot be undone.
        </ConfirmDialog>
      )}
    </section>
  );
}
