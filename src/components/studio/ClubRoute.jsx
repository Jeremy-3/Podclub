import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";
import Button from "../common/Button";
import NotFound from "../../pages/NotFound";
import RoleChip from "../common/RoleChip";
import Spinner from "../common/Spinner";
import ClubNavigation from "./ClubNavigation";
import { ClubContext } from "../../context/studioContext";
import { useClubAccess } from "../../hooks/useClubAccess";
import { useStudioContext } from "../../hooks/useStudioContext";
import { useToast } from "../../hooks/useToast";

export default function ClubRoute() {
  const { uid } = useParams();
  const { clubs, loading: clubsLoading, ensureClub, removeClub } = useStudioContext();
  const { accessByClub, loadClubAccess, clearClubAccess } = useClubAccess();
  const { toast } = useToast();
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const club = clubs.find((item) => item.uid === uid);
  const access = accessByClub[uid];

  useEffect(() => {
    if (clubsLoading) return undefined;
    let active = true;
    setStatus("loading");
    setError("");

    const resolveClub = async () => {
      try {
        await ensureClub(uid);
        const clubAccess = await loadClubAccess(uid);
        if (!active) return;
        if (!clubAccess.role) {
          removeClub(uid);
          clearClubAccess(uid);
          setStatus("not-found");
          return;
        }
        setStatus("ready");
      } catch (requestError) {
        if (!active) return;
        if ([403, 404].includes(requestError.status)) {
          setStatus("not-found");
          return;
        }
        setError(requestError.message || "Could not load this PodClub.");
        setStatus("error");
        toast(requestError.message || "Could not load this PodClub.", { tone: "error" });
      }
    };

    resolveClub();
    return () => {
      active = false;
    };
  }, [uid, clubsLoading, ensureClub, loadClubAccess, clearClubAccess, removeClub, toast, attempt]);

  if (clubsLoading || status === "loading") {
    return <Spinner label="Opening your PodClub..." />;
  }
  if (status === "not-found") return <NotFound />;
  if (status === "error") {
    return (
      <section className="surface-card p-6" role="alert">
        <p>{error}</p>
        <Button className="mt-4" onClick={() => setAttempt((value) => value + 1)}>
          Try again
        </Button>
      </section>
    );
  }
  if (!club || !access) return <Spinner label="Opening your PodClub..." />;

  return (
    <ClubContext.Provider value={{ club, access }}>
      <section className="min-w-0 space-y-5">
        <header className="surface-card p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="eyebrow">Your PodClub</p>
              <h2 className="mt-2 truncate font-display text-3xl font-bold">
                {club.name}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
                {club.description || "A place for good conversation."}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <RoleChip role={access.my_role} />
              <span className="rounded-full bg-paper px-3 py-2 text-xs font-semibold text-ink-soft">
                {club.member_count ?? 0} members
              </span>
            </div>
          </div>
          <ClubNavigation uid={uid} />
        </header>
        <Outlet />
      </section>
    </ClubContext.Provider>
  );
}
