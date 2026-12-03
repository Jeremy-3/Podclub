import { useEffect, useState } from "react";
import { FaArrowRight, FaHeadphones } from "react-icons/fa";
import { Link, useNavigate, useParams } from "react-router-dom";
import { acceptInvite, previewInvite } from "../api/invites";
import { useAuth } from "../hooks/useAuth";

function Invite() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [podclub, setPodClub] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);
  const { user, status: authStatus } = useAuth();
  const isLoggedIn = Boolean(user);
  const returnPath = `/invite/${encodeURIComponent(token || "")}`;

  useEffect(() => {
    let active = true;
    previewInvite(token)
      .then((response) => {
        if (!active) return;
        const invitedPodClub = response.data?.podclub;
        if (!invitedPodClub) {
          throw new Error("The API returned an invalid invitation.");
        }
        setPodClub(invitedPodClub);
        setExpiresAt(response.data?.expires_at || null);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "This invitation could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleAccept = async () => {
    setError("");
    setIsAccepting(true);
    try {
      await acceptInvite(token);
      navigate("/app", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "The invitation could not be accepted.");
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-[calc(100vh-15rem)] max-w-3xl place-items-center px-5 py-14 sm:px-8">
      <section className="surface-card w-full max-w-xl p-7 text-center sm:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-tangerine/15 text-xl text-tangerine">
          <FaHeadphones aria-hidden="true" />
        </span>
        <p className="eyebrow mt-6">A seat is waiting</p>
        <h1 className="mt-3 font-display text-4xl font-bold">
          Join the conversation
        </h1>

        {isLoading ? (
          <p role="status" className="mt-5 text-ink-soft">
            Checking your invitation...
          </p>
        ) : podclub ? (
          <>
            <p className="mt-5 text-ink-soft">You have been invited to</p>
            <h2 className="mt-2 font-display text-3xl font-bold">{podclub.name}</h2>
            {expiresAt && (
              <p className="mt-3 text-sm text-ink-soft">
                Invitation expires {new Date(expiresAt).toLocaleString()}.
              </p>
            )}
            {authStatus === "loading" ? (
              <p role="status" className="mt-7 text-sm text-ink-soft">Checking your sign-in…</p>
            ) : isLoggedIn ? (
              <button
                type="button"
                onClick={handleAccept}
                disabled={isAccepting}
                className="btn-primary mt-7"
              >
                {isAccepting ? "Joining..." : "Accept invitation"}
                {!isAccepting && <FaArrowRight aria-hidden="true" />}
              </button>
            ) : (
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  to={`/login?next=${encodeURIComponent(returnPath)}`}
                  className="btn-primary"
                >
                  Log in to join
                </Link>
                <Link
                  to={`/register?next=${encodeURIComponent(returnPath)}`}
                  className="btn-secondary"
                >
                  Create an account
                </Link>
              </div>
            )}
          </>
        ) : null}

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-[#e8b3a5] bg-[#fbe9e3] px-4 py-3 text-left text-sm text-[#8d351f]"
          >
            {error}
          </p>
        )}
      </section>
    </main>
  );
}

export default Invite;
