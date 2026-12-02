import { apiRequest } from "./client";

export function listPublicClubs(query = {}) {
  return apiRequest("/podclubs/public", { auth: false, query });
}
