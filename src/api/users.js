import { apiRequest } from "./client";

export function listUsers(query = {}) {
  return apiRequest("/users", { query });
}

export function createUser(user) {
  return apiRequest("/users", { method: "POST", body: user });
}

export function getUser(uid) {
  return apiRequest(`/users/${uid}`);
}

export function updateUser(uid, changes) {
  return apiRequest(`/users/${uid}`, { method: "PUT", body: changes });
}

export function getUserProfile(uid) {
  return apiRequest(`/users/${uid}/profile`);
}

export function updateMyProfile(changes) {
  return apiRequest("/users/me", { method: "PUT", body: changes });
}

export function changeMyPassword(passwordChanges) {
  return apiRequest("/users/me/password", {
    method: "POST",
    body: passwordChanges,
  });
}

export function banUser(uid) {
  return apiRequest(`/users/${uid}/ban`, { method: "POST" });
}

export function unbanUser(uid) {
  return apiRequest(`/users/${uid}/unban`, { method: "POST" });
}
