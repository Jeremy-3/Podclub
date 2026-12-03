import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Button from "../common/Button";
import Can from "../common/Can";
import Spinner from "../common/Spinner";
import { useAuth } from "../../hooks/useAuth";
import { useClubContext } from "../../hooks/useStudioContext";
import { useToast } from "../../hooks/useToast";
import { useClubChat } from "../../hooks/useClubChat";
import MessageComposer from "./MessageComposer";
import MessageEditForm from "./MessageEditForm";
import MessageItem from "./MessageItem";
import ReportMessageModal from "./ReportMessageModal";

export default function ChatTab() {
  const { club, access } = useClubContext();
  const { user } = useAuth();
  const { toast } = useToast();
  const chat = useClubChat();
  const { hasOlder, loadingOlder, loadOlder: loadOlderMessages } = chat;
  const [newMessageCount, setNewMessageCount] = useState(0);
  const [editingMessage, setEditingMessage] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);
  const logRef = useRef(null);
  const atBottomRef = useRef(true);
  const previousLengthRef = useRef(0);
  const previousLastUidRef = useRef(null);
  const initializedRef = useRef(false);
  const prependSnapshotRef = useRef(null);
  const loadingOlderRef = useRef(false);

  const closeReport = useCallback(() => setReportTarget(null), []);

  useEffect(() => {
    initializedRef.current = false;
    previousLengthRef.current = 0;
    previousLastUidRef.current = null;
    prependSnapshotRef.current = null;
    loadingOlderRef.current = false;
    atBottomRef.current = true;
    setNewMessageCount(0);
    setEditingMessage(null);
    setReportTarget(null);
  }, [club.uid]);

  const scrollToBottom = useCallback((behavior = "smooth") => {
    const log = logRef.current;
    if (!log) return;
    log.scrollTo({ top: log.scrollHeight, behavior });
    atBottomRef.current = true;
    setNewMessageCount(0);
  }, []);

  useLayoutEffect(() => {
    if (!chat.loaded) return;
    const log = logRef.current;
    if (!log) return;
    if (prependSnapshotRef.current && loadingOlder) return;

    const lastMessage = chat.messages[chat.messages.length - 1];
    if (prependSnapshotRef.current) {
      const { height, top } = prependSnapshotRef.current;
      log.scrollTop = top + log.scrollHeight - height;
      prependSnapshotRef.current = null;
    } else if (!initializedRef.current) {
      if (lastMessage) scrollToBottom("auto");
      initializedRef.current = true;
    } else {
      const addedCount = chat.messages.length - previousLengthRef.current;
      const isNewLastMessage =
        lastMessage && lastMessage.uid !== previousLastUidRef.current && addedCount > 0;
      if (isNewLastMessage) {
        if (atBottomRef.current) scrollToBottom();
        else setNewMessageCount((count) => count + addedCount);
      }
    }

    previousLengthRef.current = chat.messages.length;
    previousLastUidRef.current = lastMessage?.uid ?? null;
  }, [chat.loaded, chat.messages, loadingOlder, scrollToBottom]);

  const loadOlder = useCallback(async () => {
    const log = logRef.current;
    if (!log || loadingOlderRef.current || !hasOlder) return;
    loadingOlderRef.current = true;
    prependSnapshotRef.current = {
      height: log.scrollHeight,
      top: log.scrollTop,
    };
    const loaded = await loadOlderMessages();
    if (!loaded) prependSnapshotRef.current = null;
    loadingOlderRef.current = false;
  }, [hasOlder, loadOlderMessages]);

  const handleScroll = (event) => {
    const log = event.currentTarget;
    const distanceFromBottom = log.scrollHeight - log.clientHeight - log.scrollTop;
    atBottomRef.current = distanceFromBottom < 64;
    if (atBottomRef.current) setNewMessageCount(0);
    if (log.scrollTop < 32) loadOlder();
  };

  const handleEdit = async (message, body) => {
    await chat.editMessage(message, body);
    setEditingMessage(null);
    toast("Message updated.");
  };

  const handleSend = async (message) => {
    const sentMessage = await chat.sendMessage(message);
    if (sentMessage) toast("Message sent.");
  };

  return (
    <section className="space-y-5">
      <header className="surface-card p-5 sm:p-6">
        <p className="eyebrow">Club conversation</p>
        <h3 className="mt-2 font-display text-2xl font-bold">Chat</h3>
        <p className="mt-2 text-sm leading-6 text-ink-soft">
          Share a thought, reply to a member, or add an image.
        </p>
      </header>

      <div className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5">
          <h4 className="text-sm font-bold">Recent conversation</h4>
          {loadingOlder && (
            <span className="text-xs text-ink-soft" role="status">Loading older messages...</span>
          )}
        </div>
        <div
          ref={logRef}
          className="relative flex max-h-[min(65vh,44rem)] min-h-64 flex-col gap-3 overflow-y-auto p-4 sm:p-5"
          role="log"
          aria-label="Club chat messages"
          aria-live="polite"
          aria-relevant="additions text"
          tabIndex={0}
          onScroll={handleScroll}
        >
          {chat.loading && <Spinner label="Loading messages..." />}
          {chat.error && !chat.loaded && (
            <div className="m-auto max-w-md text-center" role="alert">
              <p className="text-sm text-[#9b3828]">{chat.error}</p>
              <Button className="mt-4" onClick={chat.retry}>Try again</Button>
            </div>
          )}
          {chat.loaded && chat.messages.length === 0 && (
            <p className="m-auto py-8 text-center text-sm text-ink-soft">
              No messages yet. Start the conversation.
            </p>
          )}
          {chat.loaded && hasOlder && (
            <Button
              variant="secondary"
              className="mx-auto"
              onClick={loadOlder}
              disabled={loadingOlder}
            >
              Load older messages
            </Button>
          )}
          {chat.messages.map((message) => (
            editingMessage?.uid === message.uid ? (
              <MessageEditForm
                key={message.uid}
                message={message}
                onSave={handleEdit}
                onCancel={() => setEditingMessage(null)}
              />
            ) : (
              <MessageItem
                key={message.uid}
                message={message}
                user={user}
                access={access}
                onEdit={setEditingMessage}
                onReply={chat.setReplyTo}
                onReport={setReportTarget}
              />
            )
          ))}
          {newMessageCount > 0 && (
            <div className="sticky bottom-2 z-10 mx-auto">
              <Button variant="secondary" onClick={() => scrollToBottom()}>
                {newMessageCount} new {newMessageCount === 1 ? "message" : "messages"}
              </Button>
            </div>
          )}
        </div>
      </div>

      <p className="rounded-xl border border-[#d9a95d] bg-[#fff4df] px-4 py-3 text-sm text-ink-soft">
        Message deletion is unavailable for now: the backend does not return a
        tombstone and redacts original content after deletion, so the chat cannot
        update a deleted message safely.
      </p>

      <Can perm="message.create" club={access} fallback={
        <p className="surface-card p-4 text-sm text-ink-soft">
          You do not have permission to send messages in this PodClub.
        </p>
      }>
        <MessageComposer
          onSend={handleSend}
          replyTo={chat.replyTo}
          onCancelReply={() => chat.setReplyTo(null)}
        />
      </Can>

      {reportTarget && (
        <ReportMessageModal
          open
          message={reportTarget}
          podclubId={club.id}
          onClose={closeReport}
        />
      )}
    </section>
  );
}
