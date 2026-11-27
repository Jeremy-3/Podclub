import { apiRequest } from "./client";

export function listInvites(podclubId, { page = 1, limit = 10 } = {}) {
  return apiRequest("/invites", {
    query: { podclub_id: podclubId, page, limit },
  });
}

export function getInvite(uid) {
  return apiRequest(`/invites/${uid}`);
}

export function createInvite(invite) {
  return apiRequest("/invites", { method: "POST", body: invite });
}

export function updateInvite(uid, changes) {
  return apiRequest(`/invites/${uid}`, { method: "PUT", body: changes });
}

export function deleteInvite(uid) {
  return apiRequest(`/invites/${uid}`, { method: "DELETE" });
}
