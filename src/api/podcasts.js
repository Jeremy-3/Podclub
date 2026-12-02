import { apiRequest } from "./client";

export function listPodcasts({ podclubId, podclub_id, ...query } = {}) {
  return apiRequest("/podcasts", {
    query: { ...query, podclub_id: podclubId ?? podclub_id },
  });
}

export function getPodcast(uid) {
  return apiRequest(`/podcasts/${uid}`);
}

export function createPodcast(podcast) {
  return apiRequest("/podcasts", { method: "POST", body: podcast });
}

export function updatePodcast(uid, changes) {
  return apiRequest(`/podcasts/${uid}`, { method: "PUT", body: changes });
}

export function deletePodcast(uid) {
  return apiRequest(`/podcasts/${uid}`, { method: "DELETE" });
}
