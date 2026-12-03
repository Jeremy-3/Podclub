import { FaPodcast } from "react-icons/fa";
import { Link } from "react-router-dom";
import Button from "../common/Button";
import Can from "../common/Can";

export default function PodcastCard({
  podcast,
  clubUid,
  access,
  onEdit,
  onDelete,
}) {
  return (
    <article className="surface-card overflow-hidden">
      {podcast.cover_url ? (
        <img
          src={podcast.cover_url}
          alt=""
          className="h-44 w-full object-cover"
        />
      ) : (
        <div className="grid h-44 place-items-center bg-plum/10 text-plum">
          <FaPodcast size={42} aria-hidden="true" />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl font-bold">{podcast.title}</h3>
            <p className="mt-1 text-xs text-ink-soft">
              {podcast.episode_count ?? 0} episodes
              {podcast.is_active === false ? " · Hidden" : ""}
            </p>
          </div>
          <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink-soft">
            Podcast
          </span>
        </div>
        <p className="mt-3 min-h-12 whitespace-pre-line text-sm leading-6 text-ink-soft">
          {podcast.description || "A new series for your PodClub."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to={`/app/clubs/${clubUid}/episodes?podcast_id=${podcast.id}`}
            className="btn-secondary inline-flex min-h-11 items-center justify-center"
          >
            View episodes
          </Link>
          <Can perm="podcast.update" club={access}>
            <Button variant="secondary" onClick={() => onEdit(podcast)}>
              Edit
            </Button>
          </Can>
          <Can perm="podcast.delete" club={access}>
            <Button variant="danger" onClick={() => onDelete(podcast)}>
              Delete
            </Button>
          </Can>
        </div>
      </div>
    </article>
  );
}
