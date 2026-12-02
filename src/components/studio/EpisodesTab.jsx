import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { createEpisode, deleteEpisode, listEpisodes, updateEpisode } from "../../api/episodes";
import { listPodcasts } from "../../api/podcasts";
import Button from "../common/Button";
import Can from "../common/Can";
import ConfirmDialog from "../common/ConfirmDialog";
import EmptyState from "../common/EmptyState";
import Pagination from "../common/Pagination";
import Spinner from "../common/Spinner";
import { useAuth } from "../../hooks/useAuth";
import { useClubContext } from "../../hooks/useStudioContext";
import { useToast } from "../../hooks/useToast";
import { useAudioPlayer } from "../player/audioPlayerStore";
import EpisodeCard from "./EpisodeCard";
import EpisodeFormModal from "./EpisodeFormModal";

const PAGE_LIMIT = 12;

export default function EpisodesTab() {
  const { club, access } = useClubContext();
  const { user } = useAuth();
  const { toast } = useToast();
  const { currentEpisode, isPlaying, playEpisode, togglePlayback } = useAudioPlayer();
  const [searchParams, setSearchParams] = useSearchParams();
  const [catalog, setCatalog] = useState({
    podcasts: [],
    episodes: [],
    total: 0,
    loading: true,
    error: "",
  });
  const [page, setPage] = useState(1);
  const [formDialog, setFormDialog] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const requestedPodcastFilter = searchParams.get("podcast_id") || "";
  const podcastFilter = /^\d+$/.test(requestedPodcastFilter)
    ? requestedPodcastFilter
    : "";

  useEffect(() => {
    let active = true;
    setCatalog((current) => ({ ...current, loading: true, error: "" }));
    Promise.all([
      listPodcasts({ podclubId: club.id, page: 1, limit: 100 }),
      listEpisodes({
        podclubId: club.id,
        podcastId: podcastFilter ? Number(podcastFilter) : undefined,
        page,
        limit: PAGE_LIMIT,
        sort: "newest",
      }),
    ])
      .then(([podcastResponse, episodeResponse]) => {
        if (!Array.isArray(podcastResponse.data) || !Array.isArray(episodeResponse.data)) {
          throw new Error("The API returned an invalid podcast or episode list.");
        }
        if (active) {
          setCatalog({
            podcasts: podcastResponse.data,
            episodes: episodeResponse.data,
            total: episodeResponse.total ?? episodeResponse.data.length,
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
            error: requestError.message || "Could not load episodes.",
          }));
        }
      });
    return () => {
      active = false;
    };
  }, [club.id, page, podcastFilter]);

  const changeFilter = (event) => {
    const next = new URLSearchParams(searchParams);
    if (event.target.value) next.set("podcast_id", event.target.value);
    else next.delete("podcast_id");
    setSearchParams(next, { replace: true });
    setPage(1);
  };

  const saveEpisode = async (values) => {
    const { podcast_id: podcastId, ...changes } = values;
    const response = formDialog.episode
      ? await updateEpisode(formDialog.episode.uid, changes)
      : await createEpisode({ ...changes, podcast_id: podcastId });
    const savedEpisode = response.data ?? response;
    if (!savedEpisode.uid) {
      throw new Error("The API did not return the saved episode.");
    }
    setCatalog((current) => {
      const episodes = formDialog.episode
        ? current.episodes.map((item) => item.uid === savedEpisode.uid ? savedEpisode : item)
        : [savedEpisode, ...current.episodes].slice(0, PAGE_LIMIT);
      return {
        ...current,
        episodes,
        total: formDialog.episode ? current.total : current.total + 1,
      };
    });
    if (!formDialog.episode) setPage(1);
    toast(formDialog.episode ? "Episode updated." : "Episode created.");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteEpisode(deleteTarget.uid);
      setCatalog((current) => ({
        ...current,
        episodes: current.episodes.filter((item) => item.uid !== deleteTarget.uid),
        total: Math.max(0, current.total - 1),
      }));
      if (catalog.episodes.length === 1 && page > 1) setPage((current) => current - 1);
      toast("Episode deleted.");
      setDeleteTarget(null);
    } catch (requestError) {
      toast(requestError.message || "Could not delete this episode.", { tone: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const play = (episode) => {
    if (currentEpisode?.uid === episode.uid && isPlaying) {
      togglePlayback();
      return;
    }
    playEpisode(episode, catalog.episodes);
  };

  return (
    <section className="space-y-5">
      <header className="surface-card flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
        <div>
          <p className="eyebrow">Listen together</p>
          <h3 className="mt-2 font-display text-2xl font-bold">Episodes</h3>
          <p className="mt-2 text-sm text-ink-soft">
            Browse and play episodes, or add a new recording to a podcast.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold">
            <span className="mb-2 block">Filter by podcast</span>
            <select
              value={podcastFilter}
              onChange={changeFilter}
              className="field-control min-h-11 min-w-48"
            >
              <option value="">All podcasts</option>
              {catalog.podcasts.map((podcast) => (
                <option key={podcast.id} value={podcast.id}>{podcast.title}</option>
              ))}
            </select>
          </label>
          <Can perm="episode.create" club={access}>
            <Button
              disabled={!catalog.podcasts.length}
              onClick={() => setFormDialog({ episode: null })}
            >
              Add episode
            </Button>
          </Can>
        </div>
      </header>

      {catalog.error && (
        <p className="surface-card p-5 text-sm text-[#9b3828]" role="alert">{catalog.error}</p>
      )}
      {catalog.loading ? (
        <Spinner label="Loading episodes..." />
      ) : !catalog.podcasts.length ? (
        <EmptyState
          title="Create a podcast first"
          description="Episodes belong to a podcast series. Create one before adding audio."
          action={
            <Link to={`/app/clubs/${club.uid}/podcasts`} className="btn-primary inline-flex items-center">
              Open podcasts
            </Link>
          }
          className="surface-card min-h-56"
        />
      ) : catalog.episodes.length ? (
        <>
          <div className="space-y-4">
            {catalog.episodes.map((episode) => (
              <EpisodeCard
                key={episode.uid}
                episode={episode}
                access={access}
                user={user}
                isPlaying={currentEpisode?.uid === episode.uid && isPlaying}
                onPlay={play}
                onEdit={(item) => setFormDialog({ episode: item })}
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
          title={podcastFilter ? "No episodes in this podcast yet" : "No episodes yet"}
          description="Upload an audio file to publish the first episode in this club."
          className="surface-card min-h-56"
        />
      )}

      {formDialog && (
        <EpisodeFormModal
          key={formDialog.episode?.uid ?? "new-episode"}
          open
          onClose={() => setFormDialog(null)}
          onSave={saveEpisode}
          episode={formDialog.episode}
          podcasts={catalog.podcasts}
          defaultPodcastId={podcastFilter}
          club={club}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this episode?"
        confirmLabel="Delete episode"
        busy={deleting}
      >
        <p>This permanently deletes “{deleteTarget?.title}”. This action cannot be undone.</p>
      </ConfirmDialog>
    </section>
  );
}
