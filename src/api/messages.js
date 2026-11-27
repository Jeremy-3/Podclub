import { apiRequest } from "./client";

export function listMessages(podclubId, { page = 1, limit = 10 } = {}) {
  return apiRequest("/messages", {
    query: { podclub_id: podclubId, page, limit },
  });
}

export function getMessage(uid) {
  return apiRequest(`/messages/${uid}`);
}

export function createMessage(message) {
  return apiRequest("/messages", {
    method: "POST",
    body: message,
  });
}

export function updateMessage(uid, changes) {
  return apiRequest(`/messages/${uid}`, {
    method: "PUT",
    body: changes,
  });
}

export function deleteMessage(uid) {
  return apiRequest(`/messages/${uid}`, {
    method: "DELETE",
  });
}
