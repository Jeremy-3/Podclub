import { apiRequest } from "./client";

export function listEpisodes({
  podclubId,
  podclub_id,
  podcastId,
  podcast_id,
  ...query
} = {}) {
  return apiRequest("/episodes", {
    query: {
      ...query,
      podclub_id: podclubId ?? podclub_id,
      podcast_id: podcastId ?? podcast_id,
    },
  });
}

export function getEpisode(uid) {
  return apiRequest(`/episodes/${uid}`);
}

export function createEpisode(episode) {
  return apiRequest("/episodes", { method: "POST", body: episode });
}

export function updateEpisode(uid, changes) {
  return apiRequest(`/episodes/${uid}`, { method: "PUT", body: changes });
}

export function deleteEpisode(uid) {
  return apiRequest(`/episodes/${uid}`, { method: "DELETE" });
}
