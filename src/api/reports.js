import { apiRequest } from "./client";

export function listReports({ podclubId, podclub_id, ...query } = {}) {
  return apiRequest("/reports", {
    query: { ...query, podclub_id: podclubId ?? podclub_id },
  });
}

export function getReport(uid) {
  return apiRequest(`/reports/${uid}`);
}

export function createReport(report) {
  return apiRequest("/reports", { method: "POST", body: report });
}

export function updateReport(uid, changes) {
  return apiRequest(`/reports/${uid}`, { method: "PUT", body: changes });
}

export function deleteReport(uid) {
  return apiRequest(`/reports/${uid}`, { method: "DELETE" });
}
