export function readAudioDuration(file) {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    const source = URL.createObjectURL(file);
    let settled = false;

    const finish = (error, duration) => {
      if (settled) return;
      settled = true;
      audio.removeEventListener("loadedmetadata", handleMetadata);
      audio.removeEventListener("error", handleError);
      audio.removeAttribute("src");
      URL.revokeObjectURL(source);
      if (error) reject(error);
      else resolve(duration);
    };

    const handleMetadata = () => {
      const duration = Math.round(audio.duration);
      if (!Number.isFinite(duration) || duration < 1) {
        finish(new Error("Could not read the audio duration."));
        return;
      }
      finish(null, duration);
    };
    const handleError = () => {
      finish(new Error("Could not read this audio file's duration."));
    };

    audio.preload = "metadata";
    audio.addEventListener("loadedmetadata", handleMetadata, { once: true });
    audio.addEventListener("error", handleError, { once: true });
    audio.src = source;
    audio.load();
  });
}
