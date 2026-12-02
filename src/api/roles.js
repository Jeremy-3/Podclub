import { apiRequest } from "./client";

export function listRoles(query = {}) {
  return apiRequest("/roles", { query });
}
