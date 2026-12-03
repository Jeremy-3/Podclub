import { useEffect, useState } from "react";
import { createPodcast, deletePodcast, listPodcasts, updatePodcast } from "../../api/podcasts";
import Button from "../common/Button";
import Can from "../common/Can";
import ConfirmDialog from "../common/ConfirmDialog";
import EmptyState from "../common/EmptyState";
import Pagination from "../common/Pagination";
import Spinner from "../common/Spinner";
import { useClubContext } from "../../hooks/useStudioContext";
import { useToast } from "../../hooks/useToast";
import PodcastCard from "./PodcastCard";
import PodcastFormModal from "./PodcastFormModal";

const PAGE_LIMIT = 12;

export default function PodcastsTab() {
  const { club, access } = useClubContext();
  const { toast } = useToast();
  const [catalog, setCatalog] = useState({ items: [], total: 0, loading: true, error: "" });
  const [page, setPage] = useState(1);
  const [formDialog, setFormDialog] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setCatalog((current) => ({ ...current, loading: true, error: "" }));
    listPodcasts({ podclubId: club.id, page, limit: PAGE_LIMIT })
      .then((response) => {
        if (!Array.isArray(response.data)) {
          throw new Error("The API returned an invalid podcast list.");
        }
        if (active) {
          setCatalog({
            items: response.data,
            total: response.total ?? response.data.length,
            loading: false,
            error: "",
          });
        }
      })
      .catch((requestError) => {
        if (active) {
          setCatalog((current) => ({
            ...current,
            loading: false,
            error: requestError.message || "Could not load podcasts.",
          }));
        }
      });
    return () => {
      active = false;
    };
  }, [club.id, page]);

  const savePodcast = async (values) => {
    const response = formDialog.podcast
      ? await updatePodcast(formDialog.podcast.uid, values)
      : await createPodcast({ ...values, podclub_id: club.id });
    const savedPodcast = response.data ?? response;
    if (!savedPodcast.uid) {
      throw new Error("The API did not return the saved podcast.");
    }
    setCatalog((current) => {
      const items = formDialog.podcast
        ? current.items.map((item) => item.uid === savedPodcast.uid ? savedPodcast : item)
        : [savedPodcast, ...current.items].slice(0, PAGE_LIMIT);
      return {
        ...current,
        items,
        total: formDialog.podcast ? current.total : current.total + 1,
      };
    });
    if (!formDialog.podcast) setPage(1);
    toast(formDialog.podcast ? "Podcast updated." : "Podcast created.");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePodcast(deleteTarget.uid);
      setCatalog((current) => ({
        ...current,
        items: current.items.filter((item) => item.uid !== deleteTarget.uid),
        total: Math.max(0, current.total - 1),
      }));
      if (catalog.items.length === 1 && page > 1) setPage((current) => current - 1);
      toast("Podcast deleted.");
      setDeleteTarget(null);
    } catch (requestError) {
      toast(requestError.message || "Could not delete this podcast.", { tone: "error" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="space-y-5">
      <header className="surface-card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7">
        <div>
          <p className="eyebrow">The library</p>
          <h3 className="mt-2 font-display text-2xl font-bold">Podcasts</h3>
          <p className="mt-2 text-sm text-ink-soft">
            Create a series, then add episodes for your club to enjoy.
          </p>
        </div>
        <Can perm="podcast.create" club={access}>
          <Button onClick={() => setFormDialog({ podcast: null })}>Create podcast</Button>
        </Can>
      </header>

      {catalog.error && (
        <p className="surface-card p-5 text-sm text-[#9b3828]" role="alert">{catalog.error}</p>
      )}
      {catalog.loading ? (
        <Spinner label="Loading podcasts..." />
      ) : catalog.items.length ? (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {catalog.items.map((podcast) => (
              <PodcastCard
                key={podcast.uid}
                podcast={podcast}
                clubUid={club.uid}
                access={access}
                onEdit={(item) => setFormDialog({ podcast: item })}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
          <Pagination
            page={page}
            total={catalog.total}
            limit={PAGE_LIMIT}
            onPageChange={setPage}
          />
        </>
      ) : (
        <EmptyState
          title="No podcasts yet"
          description="Start a series for your club. Episodes can be added after the podcast is created."
          className="surface-card min-h-56"
        />
      )}

      {formDialog && (
        <PodcastFormModal
          key={formDialog.podcast?.uid ?? "new-podcast"}
          open
          onClose={() => setFormDialog(null)}
          onSave={savePodcast}
          podcast={formDialog.podcast}
          club={club}
          access={access}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this podcast?"
        confirmLabel="Delete podcast"
        busy={deleting}
      >
        <p>
          This permanently deletes “{deleteTarget?.title}” and all its episodes.
          Episode audio files may remain in storage until backend cleanup is available.
        </p>
      </ConfirmDialog>
    </section>
  );
}
