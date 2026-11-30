import { useEffect, useState } from "react";
import {
  FaArrowRight,
  FaComments,
  FaEdit,
  FaPaperPlane,
  FaPlus,
  FaTrash,
  FaUsers,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { createInvite } from "../api/invites";
import {
  createMessage,
  deleteMessage,
  listMessages,
  updateMessage,
} from "../api/messages";
import {
  createPodClub,
  deletePodClub,
  listPodClubs,
  updatePodClub,
} from "../api/podclubs";

function UserDashboard() {
  const [clubs, setClubs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentClub, setCurrentClub] = useState(null);
  const [newClubName, setNewClubName] = useState("");
  const [clubDescription, setClubDescription] = useState("");
  const [newMessageContent, setNewMessageContent] = useState("");
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editedMessageContent, setEditedMessageContent] = useState("");
  const [editingClubUid, setEditingClubUid] = useState(null);
  const [editingClubDescription, setEditingClubDescription] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const userId = localStorage.getItem("user_id");
  const isClubOwner = currentClub?.my_role === "club_owner";
  const canInvite = isClubOwner || currentClub?.my_role === "club_moderator";

  const selectClub = (club) => {
    setCurrentClub(club);
    setInviteLink("");
    setInviteEmail("");
    setError("");
    setNotice("");
  };

  const loadClubs = async () => {
    const response = await listPodClubs({ mine: true, limit: 100 });
    setClubs(response.data || []);
  };

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      navigate("/login");
      return;
    }

    loadClubs().catch((requestError) => {
      setError(requestError.message || "Failed to load your PodClubs.");
    });
  }, [navigate]);

  useEffect(() => {
    let active = true;
    if (!currentClub) {
      setMessages([]);
      return () => {
        active = false;
      };
    }

    setMessages([]);
    listMessages(currentClub.id, { limit: 100 })
      .then((response) => {
        if (active) setMessages(response.data || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Failed to load messages.");
      });

    return () => {
      active = false;
    };
  }, [currentClub]);

  const handleCreateClub = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!newClubName.trim() || !clubDescription.trim()) {
      setError("A PodClub name and description are both needed.");
      return;
    }

    try {
      const response = await createPodClub({
        name: newClubName.trim(),
        description: clubDescription.trim(),
      });
      setClubs((current) => [response.data, ...current]);
      selectClub(response.data);
      setNewClubName("");
      setClubDescription("");
      setNotice("Your new PodClub is ready.");
    } catch (requestError) {
      setError(requestError.message || "Failed to create your PodClub.");
    }
  };

  const handleUpdateClubDescription = async (event) => {
    event.preventDefault();
    if (!editingClubDescription.trim()) {
      setError("Description cannot be empty.");
      return;
    }

    try {
      const response = await updatePodClub(editingClubUid, {
        description: editingClubDescription.trim(),
      });
      setClubs((current) =>
        current.map((club) =>
          club.uid === editingClubUid ? response.data : club
        )
      );
      if (currentClub?.uid === editingClubUid) setCurrentClub(response.data);
      setEditingClubUid(null);
      setEditingClubDescription("");
      setError("");
      setNotice("PodClub details updated.");
    } catch (requestError) {
      setError(requestError.message || "Failed to update the PodClub.");
    }
  };

  const handleDeleteClub = async (club) => {
    setError("");
    try {
      await deletePodClub(club.uid);
      setClubs((current) => current.filter((item) => item.uid !== club.uid));
      if (currentClub?.uid === club.uid) setCurrentClub(null);
      setNotice("PodClub deleted.");
    } catch (requestError) {
      setError(requestError.message || "Failed to delete the PodClub.");
    }
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();
    if (!newMessageContent.trim() || !currentClub) return;

    try {
      const response = await createMessage({
        podclub_id: currentClub.id,
        body: newMessageContent.trim(),
      });
      setMessages((current) => [...current, response.data]);
      setNewMessageContent("");
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Failed to send your message.");
    }
  };

  const handleUpdateMessage = async (event) => {
    event.preventDefault();
    if (!editedMessageContent.trim()) {
      setError("Message content cannot be empty.");
      return;
    }

    try {
      const response = await updateMessage(editingMessageId, {
        body: editedMessageContent.trim(),
      });
      setMessages((current) =>
        current.map((message) =>
          message.uid === editingMessageId
            ? response.data
            : message
        )
      );
      setEditingMessageId(null);
      setEditedMessageContent("");
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Failed to update your message.");
    }
  };

  const handleDeleteMessage = async (messageUid) => {
    try {
      await deleteMessage(messageUid);
      setMessages((current) =>
        current.filter((message) => message.uid !== messageUid)
      );
    } catch (requestError) {
      setError(requestError.message || "Failed to delete the message.");
    }
  };

  const handleInviteUser = async (event) => {
    event.preventDefault();
    if (!currentClub || !inviteEmail.trim()) return;

    try {
      const response = await createInvite({
        podclub_id: currentClub.id,
        email: inviteEmail.trim(),
      });
      setInviteLink(`${window.location.origin}/invite/${response.data.token}`);
      setInviteEmail("");
      setNotice("Invite created. Copy the link to share it.");
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Failed to create the invitation.");
    }
  };

  const handleCopyInviteLink = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setNotice("Invite link copied.");
    } catch {
      setError("Could not copy the invite link.");
    }
  };

  return (
    <div className="club-workspace min-h-[calc(100vh-4.25rem)] px-5 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl">
      <header className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Your listening room</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            My studio
          </h1>
          <p className="mt-3 max-w-xl text-ink-soft">
            Pick a circle, catch up on the conversation, or start a new one.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-2xl border border-line bg-cream px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Your clubs
            </p>
            <p className="mt-1 font-display text-2xl font-bold">{clubs.length}</p>
          </div>
          <div className="rounded-2xl border border-line bg-cream px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Messages
            </p>
            <p className="mt-1 font-display text-2xl font-bold">{messages.length}</p>
          </div>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-tangerine/30 bg-tangerine/10 px-5 py-4 text-sm text-tangerine"
        >
          {error}
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="mb-5 rounded-2xl border border-olive/40 bg-olive/10 px-5 py-4 text-sm text-olive"
        >
          {notice}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[350px_minmax(0,1fr)]">
        <aside className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Your clubs</p>
              <h2 className="mt-2 font-display text-2xl font-bold">My clubs</h2>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-tangerine/15 text-tangerine">
              <FaUsers aria-hidden="true" />
            </span>
          </div>

          <form onSubmit={handleCreateClub} className="mt-6 space-y-3">
            <label htmlFor="club-name" className="sr-only">
              PodClub name
            </label>
            <input
              id="club-name"
              type="text"
              value={newClubName}
              onChange={(event) => setNewClubName(event.target.value)}
              placeholder="Give your club a name"
              className="field-control"
              required
            />
            <label htmlFor="club-description" className="sr-only">
              PodClub description
            </label>
            <textarea
              id="club-description"
              value={clubDescription}
              onChange={(event) => setClubDescription(event.target.value)}
              placeholder="What will you talk about?"
              className="field-control min-h-24 resize-y"
              rows={3}
              required
            />
            <button type="submit" className="btn-primary w-full">
              <FaPlus aria-hidden="true" /> Create a club
            </button>
          </form>

          <div className="my-6 border-t border-line" />
          <div className="space-y-2">
            {clubs.length ? (
              clubs.map((club) => {
                const selected = currentClub?.uid === club.uid;
                return (
                  <article
                    key={club.uid}
                    className={`rounded-2xl border p-4 transition ${
                      selected
                        ? "border-tangerine bg-tangerine/10"
                        : "border-transparent bg-paper hover:border-line"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => selectClub(club)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <span className="block truncate font-semibold">
                          {club.name}
                        </span>
                        <span className="mt-1 line-clamp-2 block text-sm leading-5 text-ink-soft">
                          {club.description || "A place for good conversation."}
                        </span>
                      </button>
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-olive" />
                    </div>
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectClub(club)}
                        className="rounded-full bg-cream px-3 py-1.5 text-xs font-bold text-plum transition hover:bg-tangerine hover:text-cinematic-carbon"
                      >
                        Open chat
                      </button>
                      {club.my_role === "club_owner" && (
                        <>
                          <button
                            type="button"
                            aria-label={`Edit ${club.name}`}
                            onClick={() => {
                              setEditingClubUid(club.uid);
                              setEditingClubDescription(club.description || "");
                            }}
                            className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-cream hover:text-plum"
                          >
                            <FaEdit aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${club.name}`}
                            onClick={() => handleDeleteClub(club)}
                            className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-tangerine/10 hover:text-tangerine"
                          >
                            <FaTrash aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-line px-5 py-8 text-center">
                <FaUsers className="mx-auto text-2xl text-plum/60" aria-hidden="true" />
                <p className="mt-3 font-semibold">Your first circle starts here.</p>
                <p className="mt-1 text-sm leading-6 text-ink-soft">
                  Create your first PodClub and invite people into the conversation.
                </p>
              </div>
            )}
          </div>

          {editingClubUid && (
            <form
              onSubmit={handleUpdateClubDescription}
              className="mt-5 rounded-2xl border border-line bg-paper p-4"
            >
              <label
                htmlFor="edit-club-description"
                className="mb-2 block text-sm font-semibold"
              >
                Update description
              </label>
              <textarea
                id="edit-club-description"
                value={editingClubDescription}
                onChange={(event) =>
                  setEditingClubDescription(event.target.value)
                }
                className="field-control min-h-20 resize-y"
                rows={3}
                required
              />
              <div className="mt-3 flex gap-2">
                <button type="submit" className="btn-primary !px-4 !py-2 text-sm">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingClubUid(null)}
                  className="btn-secondary !px-4 !py-2 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </aside>

        <section className="surface-card flex min-h-[620px] flex-col overflow-hidden">
          {currentClub ? (
            <>
              <header className="flex flex-col gap-5 border-b border-line px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <div className="min-w-0">
                  <p className="eyebrow">Now in the room</p>
                  <h2 className="mt-1 truncate font-display text-2xl font-bold">
                    {currentClub.name}
                  </h2>
                  <p className="mt-1 truncate text-sm text-ink-soft">
                    {currentClub.description || "Make yourself at home."}
                  </p>
                  <span className="mt-3 inline-flex rounded-full bg-tangerine/15 px-3 py-1 text-[11px] font-bold text-tangerine">
                    {isClubOwner
                      ? "You: Owner"
                      : currentClub.my_role === "club_moderator"
                        ? "Club moderator"
                        : "Club member"}
                  </span>
                </div>
                        {canInvite && (
                          <form
                            onSubmit={handleInviteUser}
                            className="flex w-full gap-2 sm:max-w-sm"
                          >
                            <label htmlFor="invite-email" className="sr-only">
                              Invite someone by email
                            </label>
                            <input
                              id="invite-email"
                              type="email"
                              placeholder="Invite by email"
                              value={inviteEmail}
                              onChange={(event) => setInviteEmail(event.target.value)}
                              required
                              className="field-control !py-2.5"
                            />
                            <button
                              type="submit"
                              aria-label="Create invitation"
                              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-tangerine text-cinematic-carbon transition hover:bg-tangerine-dark"
                            >
                              <FaArrowRight aria-hidden="true" />
                            </button>
                          </form>
                        )}
              </header>

              {inviteLink && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-plum/10 px-5 py-3 text-sm sm:px-7">
                  <span className="break-all text-plum">{inviteLink}</span>
                  <button
                    type="button"
                    onClick={handleCopyInviteLink}
                    className="font-bold text-plum underline"
                  >
                    Copy link
                  </button>
                </div>
              )}

              <div className="flex-1 space-y-4 overflow-y-auto bg-paper px-5 py-6 sm:px-7">
                {messages.length ? (
                  messages.map((message) => {
                    const messageDate = new Date(message.created_at);
                    return (
                      <article
                        key={message.uid}
                        className="max-w-2xl rounded-2xl border border-line bg-cream p-4 shadow-sm"
                      >
                        <p className="mb-2 text-xs font-semibold text-plum">
                          {message.sender?.username || "PodClub member"}
                        </p>
                        <p className="whitespace-pre-wrap break-words leading-6">
                          {message.is_deleted
                            ? "This message was deleted."
                            : message.body}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                          <time className="text-xs text-ink-soft">
                            {Number.isNaN(messageDate.getTime())
                              ? "Just now"
                              : messageDate.toLocaleString()}
                          </time>
                              {!message.is_deleted && (
                                <div className="flex items-center gap-3">
                                  {message.sender_id === Number(userId) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMessageId(message.uid);
                                    setEditedMessageContent(message.body || "");
                                  }}
                                  className="text-xs font-bold text-plum hover:text-tangerine"
                                >
                                  Edit
                                </button>
                              )}
                              {(message.sender_id === Number(userId) ||
                                isClubOwner ||
                                currentClub.my_role === "club_moderator") && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMessage(message.uid)}
                                  className="text-xs font-bold text-tangerine hover:text-white"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                        {editingMessageId === message.uid && (
                          <form
                            onSubmit={handleUpdateMessage}
                            className="mt-4 space-y-3"
                          >
                            <label
                              htmlFor="edit-message"
                              className="block text-xs font-bold uppercase tracking-wider text-ink-soft"
                            >
                              Edit message
                            </label>
                            <textarea
                              id="edit-message"
                              value={editedMessageContent}
                              onChange={(event) =>
                                setEditedMessageContent(event.target.value)
                              }
                              className="field-control min-h-20 resize-y"
                              rows={2}
                              required
                            />
                            <div className="flex gap-2">
                              <button
                                type="submit"
                                className="btn-primary !px-4 !py-2 text-sm"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingMessageId(null)}
                                className="btn-secondary !px-4 !py-2 text-sm"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}
                      </article>
                    );
                  })
                ) : (
                  <div className="grid min-h-[300px] place-items-center">
                    <div className="max-w-sm text-center">
                      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-plum/15 text-xl text-plum">
                        <FaComments aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 font-display text-2xl font-bold">
                        Break the quiet.
                      </h3>
                      <p className="mt-2 leading-6 text-ink-soft">
                        Start with a question, a recommendation, or the thing
                        you can&apos;t stop listening to.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="border-t border-line bg-cream p-4 sm:p-5"
              >
                <div className="flex items-end gap-3">
                  <label htmlFor="new-message" className="sr-only">
                    Write a message
                  </label>
                  <textarea
                    id="new-message"
                    value={newMessageContent}
                    onChange={(event) => setNewMessageContent(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        event.currentTarget.form.requestSubmit();
                      }
                    }}
                    rows={1}
                    placeholder="Add to the conversation..."
                    className="field-control max-h-32 min-h-12 resize-y"
                  />
                  <button
                    type="submit"
                    disabled={!newMessageContent.trim()}
                    aria-label="Send message"
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-tangerine text-cinematic-carbon transition hover:bg-tangerine-dark disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FaPaperPlane aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-2 text-right text-[11px] text-ink-soft">
                  Press Enter to send · Shift + Enter for a new line
                </p>
              </form>
            </>
          ) : (
            <div className="grid flex-1 place-items-center p-8">
              <div className="max-w-md text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-tangerine/15 text-2xl text-tangerine">
                  <FaComments aria-hidden="true" />
                </span>
                <p className="eyebrow mt-6">The room is yours</p>
                <h2 className="mt-3 font-display text-3xl font-bold">
                  Pick a PodClub to tune in.
                </h2>
                <p className="mt-3 leading-7 text-ink-soft">
                  Your conversations will show up here. Choose a club on the
                  left or start a new one.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
      </div>
    </div>
  );
}

export default UserDashboard;
