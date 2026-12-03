import { apiRequest } from "./client";

export function previewInvite(token) {
  return apiRequest(`/invites/preview/${encodeURIComponent(token)}`, {
    auth: false,
  });
}

export function acceptInvite(token) {
  return apiRequest("/invites/accept", {
    method: "POST",
    body: { token },
  });
}

export function listInvites(podclubIdOrQuery, query = {}) {
  const filters =
    podclubIdOrQuery && typeof podclubIdOrQuery === "object"
      ? podclubIdOrQuery
      : query;
  const podclubId =
    typeof podclubIdOrQuery === "object"
      ? filters.podclub_id ?? filters.podclubId
      : podclubIdOrQuery ?? filters.podclub_id ?? filters.podclubId;
  const params = { ...filters };
  delete params.podclub_id;
  delete params.podclubId;
  return apiRequest("/invites", {
    query: { ...params, podclub_id: podclubId },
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
