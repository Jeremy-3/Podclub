import { apiRequest } from "./client";

export function listPodcasts({
  podclubId,
  page = 1,
  limit = 10,
} = {}) {
  return apiRequest("/podcasts", {
    query: { podclub_id: podclubId, page, limit },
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
