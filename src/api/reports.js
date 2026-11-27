import { apiRequest } from "./client";

export function listReports({ page = 1, limit = 10 } = {}) {
  return apiRequest("/reports", { query: { page, limit } });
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
