import { apiRequest } from "./client";

export function login(username, password) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: new URLSearchParams({ username, password }),
  });
}

export function register(userDetails) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: userDetails,
  });
}

export function getCurrentUser() {
  return apiRequest("/auth/me");
}
