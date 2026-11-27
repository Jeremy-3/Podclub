import { apiRequest } from "./client";

export function listEpisodes({ page = 1, limit = 10 } = {}) {
  return apiRequest("/episodes", { query: { page, limit } });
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
