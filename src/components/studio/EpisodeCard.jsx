import { FaPause, FaPlay } from "react-icons/fa";
import Button from "../common/Button";
import Can from "../common/Can";

function formatDuration(seconds) {
  const minutes = Math.floor((seconds || 0) / 60);
  const remaining = Math.floor((seconds || 0) % 60);
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export default function EpisodeCard({
  episode,
  access,
  user,
  isPlaying,
  onPlay,
  onEdit,
  onDelete,
}) {
  const isOwner = episode.created_by?.id === user?.id;
  const editButton = <Button variant="secondary" onClick={() => onEdit(episode)}>Edit</Button>;
  const deleteButton = <Button variant="danger" onClick={() => onDelete(episode)}>Delete</Button>;

  return (
    <article className="surface-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">{episode.podcast?.title || "PodClub episode"}</p>
          <h3 className="mt-2 font-display text-xl font-bold">{episode.title}</h3>
          <p className="mt-2 text-xs text-ink-soft">
            {formatDuration(episode.duration)} · {episode.play_count ?? 0} plays
            {episode.is_active === false ? " · Hidden" : ""}
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => onPlay(episode)}
          aria-label={`${isPlaying ? "Pause" : "Play"} ${episode.title}`}
        >
          {isPlaying ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
          <span className="ml-2">{isPlaying ? "Playing" : "Play"}</span>
        </Button>
      </div>
      {episode.description && (
        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-ink-soft">
          {episode.description}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-xs text-ink-soft">
          {episode.created_by?.username ? `Added by ${episode.created_by.username}` : "PodClub episode"}
        </p>
        <div className="flex flex-wrap gap-2">
          <Can
            perm="episode.update_any"
            club={access}
            fallback={isOwner ? (
              <Can perm="episode.update_own" club={access}>{editButton}</Can>
            ) : null}
          >
            {editButton}
          </Can>
          <Can
            perm="episode.delete_any"
            club={access}
            fallback={isOwner ? (
              <Can perm="episode.delete_own" club={access}>{deleteButton}</Can>
            ) : null}
          >
            {deleteButton}
          </Can>
        </div>
      </div>
    </article>
  );
}
