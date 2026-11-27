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

async function readResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.msg || "The request could not be completed.");
  }
  return data;
}

function UserDashboard() {
  const [channels, setChannels] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentChannel, setCurrentChannel] = useState(null);
  const [newChannelName, setNewChannelName] = useState("");
  const [channelDescription, setChannelDescription] = useState("");
  const [newMessageContent, setNewMessageContent] = useState("");
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editedMessageContent, setEditedMessageContent] = useState("");
  const [editingChannelId, setEditingChannelId] = useState(null);
  const [editingChannelDescription, setEditingChannelDescription] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const isChannelOwner =
    currentChannel?.owner_id != null &&
    String(currentChannel.owner_id) === String(localStorage.getItem("user_id"));

  const loadChannels = async () => {
    const response = await fetch("/api/user/channels", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    });
    const data = await readResponse(response);
    setChannels(data.channels || []);
  };

  const loadMessages = async (channelId) => {
    const response = await fetch(`/api/messages/${channelId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    });
    const data = await readResponse(response);
    setMessages(data.messages || []);
  };

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      navigate("/login");
      return;
    }

    loadChannels().catch((requestError) => {
      setError(requestError.message || "Failed to load your channels.");
    });
  }, [navigate]);

  useEffect(() => {
    if (!currentChannel) {
      setMessages([]);
      return;
    }

    loadMessages(currentChannel.id).catch((requestError) => {
      setError(requestError.message || "Failed to load messages.");
    });
  }, [currentChannel]);

  const handleCreateChannel = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!newChannelName.trim() || !channelDescription.trim()) {
      setError("A channel name and description are both needed.");
      return;
    }

    try {
      const response = await fetch("/api/channels", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify({
          name: newChannelName.trim(),
          description: channelDescription.trim(),
          owner_id: localStorage.getItem("user_id"),
        }),
      });
      const data = await readResponse(response);
      if (data.channel) {
        setChannels((current) => [...current, data.channel]);
      } else {
        await loadChannels();
      }
      setNewChannelName("");
      setChannelDescription("");
      setNotice("Your new channel is ready.");
    } catch (requestError) {
      setError(requestError.message || "Failed to create your channel.");
    }
  };

  const handleUpdateChannelDescription = async (event) => {
    event.preventDefault();
    if (!editingChannelDescription.trim()) {
      setError("Description cannot be empty.");
      return;
    }

    try {
      const response = await fetch(
        `/api/channels/${editingChannelId}/update_description`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({
            description: editingChannelDescription.trim(),
          }),
        }
      );
      await readResponse(response);
      setChannels((current) =>
        current.map((channel) =>
          channel.id === editingChannelId
            ? { ...channel, description: editingChannelDescription.trim() }
            : channel
        )
      );
      setEditingChannelId(null);
      setEditingChannelDescription("");
      setError("");
      setNotice("Channel details updated.");
    } catch (requestError) {
      setError(requestError.message || "Failed to update the channel.");
    }
  };

  const handleDeleteChannel = async (channelId) => {
    setError("");
    try {
      const response = await fetch(`/api/channels/${channelId}/delete`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });
      await readResponse(response);
      setChannels((current) =>
        current.filter((channel) => channel.id !== channelId)
      );
      if (currentChannel?.id === channelId) setCurrentChannel(null);
      setNotice("Channel deleted.");
    } catch (requestError) {
      setError(requestError.message || "Failed to delete the channel.");
    }
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();
    if (!newMessageContent.trim() || !currentChannel) return;

    try {
      const response = await fetch(`/api/messages/${currentChannel.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify({
          content: newMessageContent.trim(),
          sender_id: localStorage.getItem("user_id"),
        }),
      });
      const data = await readResponse(response);
      if (data.message) {
        setMessages((current) => [...current, data.message]);
      } else {
        await loadMessages(currentChannel.id);
      }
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
      const response = await fetch(
        `/api/messages/${editingMessageId}/update`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({ content: editedMessageContent.trim() }),
        }
      );
      await readResponse(response);
      setMessages((current) =>
        current.map((message) =>
          message.id === editingMessageId
            ? { ...message, content: editedMessageContent.trim() }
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

  const handleDeleteMessage = async (messageId) => {
    try {
      const response = await fetch(`/api/messages/${messageId}/delete`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });
      await readResponse(response);
      setMessages((current) =>
        current.filter((message) => message.id !== messageId)
      );
    } catch (requestError) {
      setError(requestError.message || "Failed to delete the message.");
    }
  };

  const handleInviteUser = async (event) => {
    event.preventDefault();
    if (!currentChannel || !inviteEmail.trim()) return;

    try {
      const response = await fetch(
        `/api/channels/${currentChannel.id}/invite`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({ email: inviteEmail.trim() }),
        }
      );
      const data = await readResponse(response);
      setInviteLink(data.invite_link || "");
      setInviteEmail("");
      setNotice(data.message || data.msg || "Invite sent.");
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Failed to send the invite.");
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
            <p className="mt-1 font-display text-2xl font-bold">{channels.length}</p>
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

          <form onSubmit={handleCreateChannel} className="mt-6 space-y-3">
            <label htmlFor="channel-name" className="sr-only">
              PodClub name
            </label>
            <input
              id="channel-name"
              type="text"
              value={newChannelName}
              onChange={(event) => setNewChannelName(event.target.value)}
              placeholder="Give your club a name"
              className="field-control"
              required
            />
            <label htmlFor="channel-description" className="sr-only">
              Channel description
            </label>
            <textarea
              id="channel-description"
              value={channelDescription}
              onChange={(event) => setChannelDescription(event.target.value)}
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
            {channels.length ? (
              channels.map((channel) => {
                const selected = currentChannel?.id === channel.id;
                return (
                  <article
                    key={channel.id}
                    className={`rounded-2xl border p-4 transition ${
                      selected
                        ? "border-tangerine bg-tangerine/10"
                        : "border-transparent bg-paper hover:border-line"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setCurrentChannel(channel)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <span className="block truncate font-semibold">
                          {channel.name}
                        </span>
                        <span className="mt-1 line-clamp-2 block text-sm leading-5 text-ink-soft">
                          {channel.description || "A place for good conversation."}
                        </span>
                      </button>
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-olive" />
                    </div>
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCurrentChannel(channel)}
                        className="rounded-full bg-cream px-3 py-1.5 text-xs font-bold text-plum transition hover:bg-tangerine hover:text-cinematic-carbon"
                      >
                        Open chat
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${channel.name}`}
                        onClick={() => {
                          setEditingChannelId(channel.id);
                          setEditingChannelDescription(channel.description || "");
                        }}
                        className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-cream hover:text-plum"
                      >
                        <FaEdit aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${channel.name}`}
                        onClick={() => handleDeleteChannel(channel.id)}
                        className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-tangerine/10 hover:text-tangerine"
                      >
                        <FaTrash aria-hidden="true" />
                      </button>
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

          {editingChannelId && (
            <form
              onSubmit={handleUpdateChannelDescription}
              className="mt-5 rounded-2xl border border-line bg-paper p-4"
            >
              <label
                htmlFor="edit-channel-description"
                className="mb-2 block text-sm font-semibold"
              >
                Update description
              </label>
              <textarea
                id="edit-channel-description"
                value={editingChannelDescription}
                onChange={(event) =>
                  setEditingChannelDescription(event.target.value)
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
                  onClick={() => setEditingChannelId(null)}
                  className="btn-secondary !px-4 !py-2 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </aside>

        <section className="surface-card flex min-h-[620px] flex-col overflow-hidden">
          {currentChannel ? (
            <>
              <header className="flex flex-col gap-5 border-b border-line px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <div className="min-w-0">
                  <p className="eyebrow">Now in the room</p>
                  <h2 className="mt-1 truncate font-display text-2xl font-bold">
                    {currentChannel.name}
                  </h2>
                  <p className="mt-1 truncate text-sm text-ink-soft">
                    {currentChannel.description || "Make yourself at home."}
                  </p>
                  <span className="mt-3 inline-flex rounded-full bg-tangerine/15 px-3 py-1 text-[11px] font-bold text-tangerine">
                    {isChannelOwner ? "You: Owner" : "Club member"}
                  </span>
                </div>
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
                    aria-label="Send invitation"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-tangerine text-cinematic-carbon transition hover:bg-tangerine-dark"
                  >
                    <FaArrowRight aria-hidden="true" />
                  </button>
                </form>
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
                    const messageDate = new Date(message.timestamp);
                    return (
                      <article
                        key={message.id}
                        className="max-w-2xl rounded-2xl border border-line bg-cream p-4 shadow-sm"
                      >
                        <p className="whitespace-pre-wrap break-words leading-6">
                          {message.content}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                          <time className="text-xs text-ink-soft">
                            {Number.isNaN(messageDate.getTime())
                              ? "Just now"
                              : messageDate.toLocaleString()}
                          </time>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMessageId(message.id);
                                setEditedMessageContent(message.content);
                              }}
                              className="text-xs font-bold text-plum hover:text-tangerine"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(message.id)}
                              className="text-xs font-bold text-tangerine hover:text-white"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        {editingMessageId === message.id && (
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
