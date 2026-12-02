import { apiRequest } from "./client";

export function searchUsers(q, query = {}) {
  return apiRequest("/users/search", { query: { ...query, q } });
}
