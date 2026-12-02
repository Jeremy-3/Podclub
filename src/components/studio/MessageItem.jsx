import Button from "../common/Button";
import Can from "../common/Can";

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function DeletedMessage({ message, access }) {
  return (
    <Can
      perm="message.delete_any"
      club={access}
      fallback={<p className="italic text-ink-soft">This message was deleted.</p>}
    >
      <div>
        {message.body && <p className="whitespace-pre-wrap break-words">{message.body}</p>}
        {!message.body && (
          <p className="italic text-ink-soft">
            The API does not provide the original message content after deletion.
          </p>
        )}
        <span className="mt-2 inline-flex rounded-full bg-paper px-2.5 py-1 text-[11px] font-semibold text-ink-soft">
          Deleted
        </span>
      </div>
    </Can>
  );
}

export default function MessageItem({
  message,
  user,
  access,
  onEdit,
  onReply,
  onReport,
}) {
  const senderId = message.sender?.id ?? message.sender_id;
  const isOwn = senderId === user.id;
  const deleteButton = (
    <Button
      variant="ghost"
      disabled
      title="Unavailable until the API returns a tombstone with the original content."
      aria-label={`Delete message from ${message.sender?.username || "member"} (temporarily unavailable)`}
    >
      Delete
    </Button>
  );

  return (
    <article
      id={`message-${message.uid}`}
      className={`max-w-[92%] rounded-2xl border px-4 py-3 sm:max-w-[82%] ${
        isOwn
          ? "ml-auto border-tangerine/30 bg-tangerine/10"
          : "mr-auto border-line bg-white/70"
      }`}
    >
      <header className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-sm font-bold">
          {message.sender?.username || (isOwn ? "You" : "Club member")}
        </span>
        <time className="text-[11px] text-ink-soft" dateTime={message.created_at}>
          {formatTime(message.created_at)}
        </time>
        {message.is_edited && !message.is_deleted && (
          <span className="text-[11px] text-ink-soft">(edited)</span>
        )}
        {message.pending && (
          <span className="text-[11px] text-ink-soft" role="status">Sending...</span>
        )}
      </header>

      {message.parent && (
        <blockquote className="mb-3 rounded-xl border-l-2 border-plum/40 bg-paper/70 px-3 py-2 text-xs text-ink-soft">
          <span className="font-semibold">
            Reply to {message.parent.sender_username || "a club member"}
          </span>
          <p className="mt-1 line-clamp-2">
            {message.parent.body || "Message content unavailable"}
          </p>
        </blockquote>
      )}

      {message.is_deleted ? (
        <DeletedMessage message={message} access={access} />
      ) : (
        <>
          {message.body && (
            <p className="whitespace-pre-wrap break-words text-sm leading-6">
              {message.body}
            </p>
          )}
          {message.image_url && (
            <a
              href={message.image_url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 block max-w-xl overflow-hidden rounded-xl"
            >
              <img
                src={message.image_url}
                alt={`Image shared by ${message.sender?.username || "a club member"}`}
                className="max-h-96 w-full object-contain"
              />
            </a>
          )}
          {message.uploading_image && (
            <p className="mt-2 text-xs text-ink-soft" role="status">Uploading image...</p>
          )}
          {!message.body && !message.image_url && !message.uploading_image && (
            <p className="text-sm italic text-ink-soft">Empty message</p>
          )}
        </>
      )}

      <footer className="mt-3 flex flex-wrap items-center gap-1">
        {message.reply_count > 0 && (
          <span className="mr-auto text-xs text-ink-soft">
            {message.reply_count} {message.reply_count === 1 ? "reply" : "replies"}
          </span>
        )}
        {!message.is_deleted && (
          <>
            <Can perm="message.create" club={access}>
              <Button variant="ghost" onClick={() => onReply(message)}>Reply</Button>
            </Can>
            {isOwn && (
              <Can perm="message.edit_own" club={access}>
                <Button variant="ghost" onClick={() => onEdit(message)}>Edit</Button>
              </Can>
            )}
            <Can
              perm="message.delete_any"
              club={access}
              fallback={isOwn ? (
                <Can perm="message.delete_own" club={access}>{deleteButton}</Can>
              ) : null}
            >
              {deleteButton}
            </Can>
            {!isOwn && (
              <Can perm="report.create">
                <Button variant="ghost" onClick={() => onReport(message)}>Report</Button>
              </Can>
            )}
          </>
        )}
      </footer>
    </article>
  );
}
