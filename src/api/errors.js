function responseMessage(data) {
  if (data && typeof data === "object") {
    const message = data.message ?? data.detail;
    if (typeof message === "string" && message.trim()) return message.trim();
    if (Array.isArray(message)) {
      return message
        .map((item) => item?.msg ?? item?.message)
        .filter(Boolean)
        .join(" ");
    }
    if (typeof data.errors === "string" && data.errors.trim()) {
      return data.errors.trim();
    }
  }

  if (typeof data === "string" && data.trim() && !/^\s*</.test(data)) {
    return data.trim();
  }

  return null;
}

export function getApiFieldErrors(data) {
  const details = data?.errors?.details;
  if (!Array.isArray(details)) return {};

  return details.reduce((fieldErrors, detail) => {
    if (typeof detail?.field === "string" && typeof detail.message === "string") {
      fieldErrors[detail.field] = detail.message;
    }
    return fieldErrors;
  }, {});
}

function rateLimitMessage(retryAfter) {
  if (!retryAfter) return "Too many requests. Please try again shortly.";

  const seconds = Number(retryAfter);
  if (Number.isFinite(seconds) && seconds >= 0) {
    const wait = Math.ceil(seconds);
    return `Too many requests. Please try again in ${wait} second${wait === 1 ? "" : "s"}.`;
  }

  const retryTime = Date.parse(retryAfter);
  if (Number.isNaN(retryTime)) {
    return "Too many requests. Please try again shortly.";
  }

  const wait = Math.max(1, Math.ceil((retryTime - Date.now()) / 1000));
  return `Too many requests. Please try again in ${wait} second${wait === 1 ? "" : "s"}.`;
}

export class ApiError extends Error {
  constructor({ status, message, fieldErrors = {}, retryAfter = null }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.retryAfter = retryAfter;
  }
}

export function createApiError(data, status, headers) {
  const retryAfter = headers?.get("Retry-After") || null;
  return new ApiError({
    status,
    message:
      status === 429
        ? rateLimitMessage(retryAfter)
        : responseMessage(data) || `Request failed (${status})`,
    fieldErrors: getApiFieldErrors(data),
    retryAfter,
  });
}

export function getApiErrorMessage(data, status) {
  return responseMessage(data) || `Request failed (${status})`;
}
