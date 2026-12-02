function formatDetails(value) {
  if (typeof value === "string" && value.trim()) return value;
  if (Array.isArray(value)) {
    const messages = value
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item.message === "string") {
          return item.field ? `${item.field}: ${item.message}` : item.message;
        }
        return null;
      })
      .filter(Boolean);
    return messages.length ? messages.join(" ") : null;
  }
  if (value && typeof value === "object") {
    if (typeof value.message === "string") return value.message;
    if (Array.isArray(value.details)) return formatDetails(value.details);
  }
  return null;
}

export function getApiErrorMessage(data, status) {
  if (data && typeof data === "object") {
    const message =
      formatDetails(data.message) ||
      formatDetails(data.detail) ||
      formatDetails(data.errors);
    if (message) return message;
  }

  if (
    typeof data === "string" &&
    data.trim() &&
    !/^\s*</.test(data)
  ) {
    return data.trim();
  }

  return `Request failed (${status})`;
}
