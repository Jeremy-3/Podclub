import { useState } from "react";
import Avatar from "../components/common/Avatar";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import ProfilePasswordForm from "../components/profile/ProfilePasswordForm";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import { uploadMediaFile } from "../api/uploads";

export default function Profile() {
  const { user, role, updateProfile, changePassword } = useAuth();
  const { toast } = useToast();
  const [username, setUsername] = useState(user?.username || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileError("");
    setSavingProfile(true);
    try {
      const changes = {};
      const nextUsername = username.trim();
      if (nextUsername !== user.username) changes.username = nextUsername;
      if (avatarFile) {
        changes.avatar_url = await uploadMediaFile(avatarFile, { kind: "avatar" });
      } else if (removeAvatar) {
        changes.avatar_url = null;
      }
      if (Object.keys(changes).length === 0) {
        toast("There are no profile changes to save.");
        return;
      }
      const updated = await updateProfile(changes);
      setUsername(updated.username);
      setAvatarFile(null);
      setRemoveAvatar(false);
      toast("Profile updated.");
    } catch (requestError) {
      setProfileError(requestError.message || "Could not update your profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const submitPasswordChange = async (changes) => {
    await changePassword(changes);
    toast("Password changed.");
  };

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="mb-8">
        <p className="eyebrow">Your account</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">Profile</h1>
        <p className="mt-3 text-ink-soft">Update how you appear around PodClub.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section className="surface-card p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-4">
            <Avatar
              src={removeAvatar ? null : user?.avatar_url}
              name={user?.username}
              size="lg"
            />
            <div className="min-w-0">
              <p className="font-semibold">{user?.email}</p>
              <p className="mt-1 text-sm capitalize text-ink-soft">{role || "Member"}</p>
            </div>
          </div>

          <form className="space-y-5" onSubmit={saveProfile}>
            {profileError && (
              <p className="text-sm text-[#9b3828]" role="alert">{profileError}</p>
            )}
            <Input
              id="profile-username"
              label="Username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              minLength={3}
              maxLength={50}
              autoComplete="username"
              required
              disabled={savingProfile}
            />
            <div>
              <label htmlFor="profile-avatar" className="mb-2 block text-sm font-semibold">
                Profile picture
              </label>
              <input
                id="profile-avatar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  setAvatarFile(event.target.files?.[0] || null);
                  setRemoveAvatar(false);
                  setProfileError("");
                }}
                disabled={savingProfile}
                className="field-control min-h-11"
              />
              {avatarFile && (
                <p className="mt-2 text-xs text-ink-soft">
                  Selected: {avatarFile.name}
                </p>
              )}
              {user?.avatar_url && !removeAvatar && (
                <Button
                  type="button"
                  variant="ghost"
                  className="mt-2 min-h-9 px-2 py-1 text-xs"
                  onClick={() => {
                    setAvatarFile(null);
                    setRemoveAvatar(true);
                  }}
                  disabled={savingProfile}
                >
                  Remove profile picture
                </Button>
              )}
              {removeAvatar && (
                <p className="mt-2 text-xs text-ink-soft">
                  Your profile picture will be removed when you save.
                </p>
              )}
            </div>
            <p className="text-xs leading-5 text-ink-soft">
              Email changes are not currently supported by the backend.
            </p>
            <Button type="submit" disabled={savingProfile || !username.trim()}>
              {savingProfile ? "Saving profile..." : "Save profile"}
            </Button>
          </form>
        </section>

        <ProfilePasswordForm onSubmit={submitPasswordChange} />
      </div>
    </div>
  );
}
