import { apiRequest } from "./client";

export function listPodClubs({
  page = 1,
  limit = 10,
  mine,
  search,
  sort,
  ...query
} = {}) {
  return apiRequest("/podclubs", {
    query: { ...query, page, limit, mine, search, sort },
  });
}

export function getPodClub(uid) {
  return apiRequest(`/podclubs/${uid}`);
}

export function createPodClub(podClub) {
  return apiRequest("/podclubs", { method: "POST", body: podClub });
}

export function updatePodClub(uid, changes) {
  return apiRequest(`/podclubs/${uid}`, { method: "PUT", body: changes });
}

export function deletePodClub(uid) {
  return apiRequest(`/podclubs/${uid}`, { method: "DELETE" });
}

export function getMyPodClubPermissions(uid) {
  return apiRequest(`/podclubs/${uid}/my-permissions`);
}
