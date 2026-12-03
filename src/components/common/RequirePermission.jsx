import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Button from "./Button";
import Spinner from "./Spinner";

export default function RequirePermission({ perm, club, children }) {
  const { user, permissions, status, error, refresh } = useAuth();
  const location = useLocation();
  const allowedPermissions = club?.permissions ?? permissions;
  const [retryError, setRetryError] = useState("");
  const retryProfile = async () => {
    setRetryError("");
    try {
      await refresh();
    } catch (requestError) {
      setRetryError(requestError.message || "Could not load your account.");
    }
  };

  if (status === "loading") {
    return <Spinner label="Checking your session…" fullPage />;
  }

  if (status === "error") {
    return (
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <p role="alert" className="text-ink-soft">{retryError || error}</p>
        <Button className="mt-5" onClick={retryProfile}>
          Try again
        </Button>
      </main>
    );
  }

  if (!user) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }

  if (perm && !allowedPermissions.includes(perm)) {
    return (
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Access not allowed</h1>
        <p className="mt-3 text-ink-soft">
          Your account does not have permission to view this page.
        </p>
      </main>
    );
  }

  return children;
}
