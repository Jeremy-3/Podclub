import { uploadMediaFile } from "../../api/uploads";
import Input from "../common/Input";

export default function ClubCoverField({
  clubId,
  coverUrl,
  disabled,
  onUploadStart,
  onUploadComplete,
  onUploadError,
  onUploadEnd,
}) {
  const handleChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    onUploadStart();
    try {
      const url = await uploadMediaFile(file, {
        kind: "club_cover",
        podclubId: clubId,
      });
      onUploadComplete(url);
    } catch (requestError) {
      onUploadError(requestError.message || "Could not upload the club cover.");
    } finally {
      onUploadEnd();
      event.target.value = "";
    }
  };

  return (
    <div className="rounded-2xl border border-line p-4">
      <p className="font-semibold">Cover image</p>
      <p className="mt-1 text-sm text-ink-soft">JPG, PNG, or WebP.</p>
      {coverUrl && (
        <img src={coverUrl} alt="" className="mt-3 h-32 w-full rounded-xl object-cover" />
      )}
      <Input
        id="settings-club-cover"
        label="Upload cover image"
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleChange}
        disabled={disabled}
        className="file:mr-3 file:rounded-full file:border-0 file:bg-plum file:px-4 file:py-2 file:font-semibold file:text-white"
      />
    </div>
  );
}
