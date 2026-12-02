import { useCallback, useMemo, useRef, useState } from "react";
import { getMyPodClubPermissions } from "../api/podclubs";
import { ClubAccessContext } from "./clubAccessContext";

export function ClubAccessProvider({ children }) {
  const cache = useRef(new Map());
  const pending = useRef(new Map());
  const [accessByClub, setAccessByClub] = useState({});

  const loadClubAccess = useCallback((uid, { force = false } = {}) => {
    if (!uid) return Promise.reject(new Error("A PodClub uid is required."));
    if (force) {
      cache.current.delete(uid);
      pending.current.delete(uid);
    } else {
      if (cache.current.has(uid)) return Promise.resolve(cache.current.get(uid));
      if (pending.current.has(uid)) return pending.current.get(uid);
    }

    let request;
    request = getMyPodClubPermissions(uid)
      .then((response) => {
        const permissions = response.data ?? response;
        if (!Array.isArray(permissions.permissions)) {
          throw new Error("The API returned invalid PodClub permissions.");
        }
        const access = {
          role: permissions.role ?? null,
          my_role: permissions.role ?? null,
          permissions: permissions.permissions,
        };
        if (pending.current.get(uid) === request) {
          cache.current.set(uid, access);
          setAccessByClub((current) => ({ ...current, [uid]: access }));
        }
        return access;
      })
      .finally(() => {
        if (pending.current.get(uid) === request) pending.current.delete(uid);
      });
    pending.current.set(uid, request);
    return request;
  }, []);

  const clearClubAccess = useCallback((uid) => {
    if (uid) {
      cache.current.delete(uid);
      pending.current.delete(uid);
      setAccessByClub((current) => {
        const next = { ...current };
        delete next[uid];
        return next;
      });
      return;
    }
    cache.current.clear();
    pending.current.clear();
    setAccessByClub({});
  }, []);

  const refreshClubAccess = useCallback(
    (uid) => loadClubAccess(uid, { force: true }),
    [loadClubAccess]
  );
  const value = useMemo(
    () => ({
      accessByClub,
      loadClubAccess,
      refreshClubAccess,
      clearClubAccess,
    }),
    [accessByClub, loadClubAccess, refreshClubAccess, clearClubAccess]
  );

  return (
    <ClubAccessContext.Provider value={value}>
      {children}
    </ClubAccessContext.Provider>
  );
}
