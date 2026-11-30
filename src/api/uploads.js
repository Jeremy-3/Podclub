import { apiRequest } from "./client";

export function signUpload(upload) {
  return apiRequest("/uploads/sign", {
    method: "POST",
    body: upload,
  });
}
