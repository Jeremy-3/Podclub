import { apiRequest } from "./client";

export function listPodClubMembers(podclubId, query = {}) {
  return apiRequest("/podclub-members", {
    query: { ...query, podclub_id: podclubId },
  });
}

export function addPodClubMember(member) {
  return apiRequest("/podclub-members", { method: "POST", body: member });
}

export function updatePodClubMemberRole(uid, role) {
  return apiRequest(`/podclub-members/${uid}`, {
    method: "PUT",
    body: { role },
  });
}

export function removePodClubMember(uid) {
  return apiRequest(`/podclub-members/${uid}`, { method: "DELETE" });
}
