import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getCurrentUser, login as loginRequest } from "../api/auth";
import { setUnauthorizedHandler } from "../api/client";
import { changeMyPassword, updateMyProfile } from "../api/users";
import { requireAccessToken } from "../utils/authToken";
import { getJwtExpiration } from "../utils/jwt";
import { AuthContext } from "./authContext";

function readProfile(response) {
  const profile = response?.data ?? response;
  if (!profile?.user) {
    throw new Error("The API returned an invalid current-user profile.");
  }
  const permissions = profile.permissions ?? profile.user.permissions ?? [];
  return {
    user: profile.user,
    role:
      typeof profile.role === "string"
        ? profile.role
        : profile.role?.name ?? profile.user.role?.name ?? null,
    permissions: permissions.map((permission) =>
      typeof permission === "string"
        ? permission
        : permission?.name ?? permission?.code
    ).filter(Boolean),
  };
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("access_token"));
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [status, setStatus] = useState(token ? "loading" : "unauthenticated");
  const [error, setError] = useState("");
  const initialized = useRef(false);

  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_id");
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setRole(null);
    setPermissions([]);
    setError("");
    setStatus("unauthenticated");
  }, []);

  const refresh = useCallback(async () => {
    try {
      const profile = readProfile(await getCurrentUser());
      setUser(profile.user);
      setRole(profile.role);
      setPermissions(profile.permissions);
      setError("");
      setStatus("authenticated");
      return profile;
    } catch (requestError) {
      if (requestError.status !== 401) {
        setError(requestError.message || "Could not load your account.");
        setStatus("error");
      }
      throw requestError;
    }
  }, []);

  const login = useCallback(async (username, password) => {
    const result = await loginRequest(username, password);
    const accessToken = requireAccessToken(result);
    localStorage.setItem("access_token", accessToken);
    localStorage.removeItem("user_id");
    localStorage.removeItem("token");
    setToken(accessToken);
    setStatus("loading");

    try {
      return await refresh();
    } catch (requestError) {
      logout();
      throw requestError;
    }
  }, [logout, refresh]);

  const updateProfile = useCallback(async (changes) => {
    const response = await updateMyProfile(changes);
    if (response?.success === false) {
      throw new Error(response.message || "Could not update your profile.");
    }
    if (!response?.data || typeof response.data !== "object") {
      throw new Error("The API did not return the updated profile.");
    }
    setUser((current) => current ? { ...current, ...response.data } : current);
    return response.data;
  }, []);

  const changePassword = useCallback(async (changes) => {
    const response = await changeMyPassword(changes);
    if (response?.success === false) {
      throw new Error(response.message || "Could not change your password.");
    }
    const accessToken = requireAccessToken(response);
    localStorage.setItem("access_token", accessToken);
    setToken(accessToken);
    return refresh();
  }, [refresh]);

  useEffect(() => {
    localStorage.removeItem("user_id");
    localStorage.removeItem("token");
    const unregister = setUnauthorizedHandler(logout);

    if (!initialized.current) {
      initialized.current = true;
      if (token) {
        const expiration = getJwtExpiration(token);
        if (expiration !== null && expiration <= Date.now()) {
          logout();
        } else {
          refresh().catch((requestError) => {
            if (requestError.status !== 401) {
              setError(requestError.message || "Could not load your account.");
              setStatus("error");
            }
          });
        }
      } else {
        setStatus("unauthenticated");
      }
    }

    return unregister;
  }, [logout, refresh, token]);

  useEffect(() => {
    if (!token) return undefined;
    const expiresAt = getJwtExpiration(token);
    if (expiresAt === null) return undefined;

    const delay = expiresAt - Date.now();
    if (delay <= 0) {
      logout();
      return undefined;
    }

    const timer = window.setTimeout(logout, Math.min(delay, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [logout, token]);

  const value = useMemo(
    () => ({
      user,
      role,
      permissions,
      status,
      error,
      login,
      logout,
      refresh,
      updateProfile,
      changePassword,
    }),
    [
      user,
      role,
      permissions,
      status,
      error,
      login,
      logout,
      refresh,
      updateProfile,
      changePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
