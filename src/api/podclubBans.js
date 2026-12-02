import { apiRequest } from "./client";

export function listPodClubBans(uid) {
  return apiRequest(`/podclubs/${uid}/bans`);
}

export function createPodClubBan(uid, ban) {
  return apiRequest(`/podclubs/${uid}/bans`, { method: "POST", body: ban });
}

export function deletePodClubBan(uid, userId) {
  return apiRequest(`/podclubs/${uid}/bans/${userId}`, { method: "DELETE" });
}
