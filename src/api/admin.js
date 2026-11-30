import { apiRequest } from "./client";

export function getAdminStats() {
  return apiRequest("/admin/stats");
}
