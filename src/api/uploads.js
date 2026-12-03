import { apiRequest } from "./client";

export function signUpload(upload) {
  return apiRequest("/uploads/sign", {
    method: "POST",
    body: upload,
  });
}

const MIME_TYPES = {
  audio: {
    mp3: "audio/mpeg",
    m4a: "audio/mp4",
    wav: "audio/wav",
    ogg: "audio/ogg",
  },
  image: {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  },
  club_cover: {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  },
  avatar: {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  },
};

const MIME_TYPE_ALIASES = {
  "audio/x-m4a": "audio/mp4",
};

function getContentType(file, kind) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const contentType = MIME_TYPES[kind]?.[extension];
  if (!contentType) {
    throw new Error("Choose a supported audio or image file.");
  }
  const reportedType = MIME_TYPE_ALIASES[file.type] ?? file.type;
  if (reportedType && reportedType !== "application/octet-stream" && reportedType !== contentType) {
    throw new Error("The selected file type does not match its filename.");
  }
  return contentType;
}

export async function uploadMediaFile(file, { kind, podclubId }) {
  if (!file?.name || !Number.isFinite(file.size)) {
    throw new Error("Choose a file to upload.");
  }
  if (!Object.hasOwn(MIME_TYPES, kind)) {
    throw new Error("This upload type is not supported.");
  }

  const contentType = getContentType(file, kind);
  const response = await signUpload({
    kind,
    podclub_id: podclubId,
    filename: file.name,
    content_type: contentType,
  });
  const signedUpload = response?.data;
  if (
    !signedUpload?.signed_url
    || !signedUpload.public_url
    || !Number.isFinite(signedUpload.max_bytes)
  ) {
    throw new Error("The API returned an invalid upload authorization.");
  }
  if (file.size > signedUpload.max_bytes) {
    throw new Error(
      `This file exceeds the ${(signedUpload.max_bytes / 1024 / 1024).toFixed(1)} MB limit.`
    );
  }

  const uploadResponse = await fetch(signedUpload.signed_url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: file,
  });
  if (!uploadResponse.ok) {
    throw new Error(`Media upload failed (HTTP ${uploadResponse.status}).`);
  }

  return signedUpload.public_url;
}
