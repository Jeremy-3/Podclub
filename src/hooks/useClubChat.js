import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createMessage, listMessages, updateMessage } from "../api/messages";
import { uploadMediaFile } from "../api/uploads";
import { useAuth } from "./useAuth";
import { useClubContext } from "./useStudioContext";
import { useToast } from "./useToast";

const MESSAGE_PAGE_SIZE = 50;
const POLL_LIMIT = 100;
const POLL_INTERVAL = 4000;

function requireMessageList(response) {
  if (!Array.isArray(response?.data)) {
    throw new Error("The API returned an invalid message list.");
  }
  return response.data;
}

function sortMessages(messages) {
  return [...messages].sort((left, right) => {
    const timeDifference =
      Date.parse(left.created_at || "") - Date.parse(right.created_at || "");
    if (Number.isFinite(timeDifference) && timeDifference !== 0) {
      return timeDifference;
    }
    return (Number(left.id) || 0) - (Number(right.id) || 0);
  });
}

function mergeMessages(current, incoming) {
  const byUid = new Map(current.map((message) => [message.uid, message]));
  for (const message of incoming) {
    if (message?.uid) byUid.set(message.uid, message);
  }
  return sortMessages([...byUid.values()]);
}

function highestId(messages) {
  return messages.reduce((highest, message) => Math.max(highest, Number(message.id) || 0), 0);
}

async function loadLatestMessages(podclubId) {
  const firstPage = await listMessages(podclubId, {
    page: 1,
    limit: MESSAGE_PAGE_SIZE,
  });
  const firstMessages = requireMessageList(firstPage);
  const total = Number(firstPage.total ?? firstMessages.length);

  if (total <= MESSAGE_PAGE_SIZE || firstMessages.length === 0) {
    return { messages: sortMessages(firstMessages), total };
  }

  const lastPageNumber = Math.ceil(total / MESSAGE_PAGE_SIZE);
  const lastPage = await listMessages(podclubId, {
    page: lastPageNumber,
    limit: MESSAGE_PAGE_SIZE,
  });
  const lastPageMessages = requireMessageList(lastPage);
  const latestId = highestId(lastPageMessages);
  if (!latestId) {
    throw new Error("Could not determine the latest message cursor.");
  }

  const latestPage = await listMessages(podclubId, {
    before_id: latestId + 1,
    limit: MESSAGE_PAGE_SIZE,
  });
  return {
    messages: sortMessages(requireMessageList(latestPage)),
    total,
  };
}

export function useClubChat() {
  const { club } = useClubContext();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [chat, setChat] = useState({
    messages: [],
    loading: true,
    loadingOlder: false,
    hasOlder: false,
    error: "",
    loaded: false,
  });
  const [replyTo, setReplyTo] = useState(null);
  const [retryKey, setRetryKey] = useState(0);
  const messagesRef = useRef([]);
  const latestIdRef = useRef(0);
  const pollingRef = useRef(false);
  const pollErrorShownRef = useRef(false);

  useEffect(() => {
    setReplyTo(null);
  }, [club.id]);

  useEffect(() => {
    messagesRef.current = chat.messages;
  }, [chat.messages]);

  const handleAccessDenied = useCallback((requestError) => {
    if (requestError.status !== 403) return false;
    toast(requestError.message || "You no longer have permission to read this club.", {
      tone: "error",
    });
    navigate("/app", { replace: true });
    return true;
  }, [navigate, toast]);

  useEffect(() => {
    let active = true;
    setChat({
      messages: [],
      loading: true,
      loadingOlder: false,
      hasOlder: false,
      error: "",
      loaded: false,
    });
    messagesRef.current = [];
    latestIdRef.current = 0;
    pollErrorShownRef.current = false;

    loadLatestMessages(club.id)
      .then(({ messages, total }) => {
        if (!active) return;
        messagesRef.current = messages;
        latestIdRef.current = highestId(messages);
        setChat({
          messages,
          loading: false,
          loadingOlder: false,
          hasOlder: total > messages.length,
          error: "",
          loaded: true,
        });
      })
      .catch((requestError) => {
        if (!active || handleAccessDenied(requestError)) return;
        const message = requestError.message || "Could not load club messages.";
        setChat((current) => ({ ...current, loading: false, error: message }));
        toast(message, { tone: "error" });
      });

    return () => {
      active = false;
    };
  }, [club.id, retryKey, handleAccessDenied, toast]);

  useEffect(() => {
    if (!chat.loaded) return undefined;
    let active = true;

    const poll = async () => {
      if (!active || pollingRef.current || document.visibilityState !== "visible") return;
      pollingRef.current = true;
      try {
        let cursor = latestIdRef.current;
        const incoming = [];
        let batch = [];
        do {
          const query = cursor > 0
            ? { after_id: cursor, limit: POLL_LIMIT }
            : { page: 1, limit: POLL_LIMIT };
          const response = await listMessages(club.id, query);
          batch = requireMessageList(response);
          if (!batch.length) break;
          incoming.push(...batch);
          const nextCursor = highestId(batch);
          if (nextCursor <= cursor) break;
          cursor = nextCursor;
        } while (active && batch.length === POLL_LIMIT);

        if (incoming.length && active) {
          latestIdRef.current = Math.max(latestIdRef.current, highestId(incoming));
          setChat((current) => ({
            ...current,
            messages: mergeMessages(current.messages, incoming),
          }));
        }
        pollErrorShownRef.current = false;
      } catch (requestError) {
        if (handleAccessDenied(requestError)) {
          active = false;
          return;
        }
        if (!pollErrorShownRef.current) {
          toast(requestError.message || "Could not refresh club messages.", {
            tone: "error",
          });
          pollErrorShownRef.current = true;
        }
      } finally {
        pollingRef.current = false;
      }
    };

    const interval = window.setInterval(poll, POLL_INTERVAL);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") poll();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [club.id, chat.loaded, handleAccessDenied, toast]);

  const loadOlder = useCallback(async () => {
    const oldest = messagesRef.current[0];
    if (!oldest?.id || chat.loadingOlder || !chat.hasOlder) return false;
    setChat((current) => ({ ...current, loadingOlder: true }));
    try {
      const response = await listMessages(club.id, {
        before_id: oldest.id,
        limit: MESSAGE_PAGE_SIZE,
      });
      const olderMessages = requireMessageList(response);
      if (olderMessages.length) {
        messagesRef.current = mergeMessages(messagesRef.current, olderMessages);
        setChat((current) => ({
          ...current,
          messages: mergeMessages(current.messages, olderMessages),
          hasOlder: olderMessages.length === MESSAGE_PAGE_SIZE,
        }));
        return true;
      }
      setChat((current) => ({ ...current, hasOlder: false }));
      return false;
    } catch (requestError) {
      if (!handleAccessDenied(requestError)) {
        toast(requestError.message || "Could not load older messages.", {
          tone: "error",
        });
      }
      return false;
    } finally {
      setChat((current) => ({ ...current, loadingOlder: false }));
    }
  }, [chat.hasOlder, chat.loadingOlder, club.id, handleAccessDenied, toast]);

  const sendMessage = useCallback(async ({ body, imageFile, parent }) => {
    const text = body.trim();
    if (!text && !imageFile) return null;

    const temporaryId = `temp-${Date.now()}-${Math.random()}`;
    const createdAt = new Date().toISOString();
    const optimisticMessage = {
      uid: temporaryId,
      id: null,
      podclub_id: club.id,
      parent_message_id: parent?.id ?? null,
      body: text || null,
      image_url: null,
      sender_id: user.id,
      sender: user,
      is_edited: false,
      is_deleted: false,
      created_at: createdAt,
      updated_at: createdAt,
      reply_count: 0,
      parent: parent ? {
        id: parent.id,
        uid: parent.uid,
        body: parent.body,
        sender_username: parent.sender?.username ?? null,
      } : null,
      pending: true,
      uploading_image: Boolean(imageFile),
    };
    setChat((current) => ({
      ...current,
      messages: mergeMessages(current.messages, [optimisticMessage]),
    }));

    try {
      const imageUrl = imageFile
        ? await uploadMediaFile(imageFile, { kind: "image", podclubId: club.id })
        : null;
      const response = await createMessage({
        podclub_id: club.id,
        parent_message_id: parent?.id ?? null,
        body: text || null,
        image_url: imageUrl,
      });
      const savedMessage = response?.data;
      if (!savedMessage?.uid || !savedMessage.id) {
        throw new Error("The API did not return the sent message.");
      }
      latestIdRef.current = Math.max(latestIdRef.current, Number(savedMessage.id));
      setChat((current) => ({
        ...current,
        messages: mergeMessages(
          current.messages
            .filter((message) => message.uid !== temporaryId)
            .map((message) => (
              parent?.uid === message.uid
                ? { ...message, reply_count: (message.reply_count || 0) + 1 }
                : message
            )),
          [savedMessage]
        ),
      }));
      return savedMessage;
    } catch (requestError) {
      setChat((current) => ({
        ...current,
        messages: current.messages.filter((message) => message.uid !== temporaryId),
      }));
      throw requestError;
    }
  }, [club.id, user]);

  const editMessage = useCallback(async (message, body) => {
    const response = await updateMessage(message.uid, { body });
    const updatedMessage = response?.data;
    if (!updatedMessage?.uid) {
      throw new Error("The API did not return the updated message.");
    }
    setChat((current) => ({
      ...current,
      messages: mergeMessages(current.messages, [updatedMessage]),
    }));
    return updatedMessage;
  }, []);

  return {
    ...chat,
    replyTo,
    setReplyTo,
    retry: () => setRetryKey((current) => current + 1),
    loadOlder,
    sendMessage,
    editMessage,
  };
}
