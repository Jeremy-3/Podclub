import { createApiError } from "./errors";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").trim().replace(
  /\/+$/,
  ""
);

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null;
  };
}

export async function apiRequest(
  path,
  { auth = true, body, headers = {}, query, signal, ...options } = {}
) {
  if (import.meta.env.PROD && !/^https?:\/\//i.test(API_BASE_URL)) {
    throw new Error(
      "Set VITE_API_BASE_URL to the absolute FastAPI URL in production."
    );
  }

  const token = localStorage.getItem("access_token");
  const requestHeaders = { Accept: "application/json", ...headers };
  const requestOptions = { ...options, headers: requestHeaders, signal };

  if (auth && token && !requestHeaders.Authorization) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined) {
    if (body instanceof URLSearchParams || body instanceof FormData) {
      requestOptions.body = body;
    } else {
      requestHeaders["Content-Type"] = "application/json";
      requestOptions.body = JSON.stringify(body);
    }
  }

  const queryString = new URLSearchParams();
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      queryString.set(key, String(value));
    }
  });

  const serializedQuery = queryString.toString();
  const endpoint = `${API_BASE_URL}/${path.replace(/^\/+/, "")}${
    serializedQuery ? `?${serializedQuery}` : ""
  }`;
  const response = await fetch(endpoint, requestOptions);
  const responseText = await response.text();
  let data = responseText;
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      // Keep plain-text responses available for error reporting.
    }
  } else {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401) unauthorizedHandler?.();
    throw createApiError(data, response.status, response.headers);
  }

  return data;
}
