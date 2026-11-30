import { apiRequest } from "./client";

export function listUsers({ page = 1, limit = 10 } = {}) {
  return apiRequest("/users", { query: { page, limit } });
}

export function getUser(uid) {
  return apiRequest(`/users/${uid}`);
}

export function getUserProfile(uid) {
  return apiRequest(`/users/${uid}/profile`);
}

export function updateMyProfile(changes) {
  return apiRequest("/users/me", { method: "PUT", body: changes });
}

export function banUser(uid) {
  return apiRequest(`/users/${uid}/ban`, { method: "POST" });
}

export function unbanUser(uid) {
  return apiRequest(`/users/${uid}/unban`, { method: "POST" });
}
