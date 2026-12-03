import { useAuth } from "../../hooks/useAuth";

export default function Can({ perm, club, fallback = null, children }) {
  const { permissions } = useAuth();
  const availablePermissions = club?.permissions ?? permissions;
  const allowed =
    typeof perm === "string" && availablePermissions.includes(perm);

  return allowed ? children : fallback;
}
