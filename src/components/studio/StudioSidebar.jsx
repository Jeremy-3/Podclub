import { useState } from "react";
import { Link, NavLink, useMatch, useNavigate } from "react-router-dom";
import Button from "../common/Button";
import Can from "../common/Can";
import EmptyState from "../common/EmptyState";
import RoleChip from "../common/RoleChip";
import Spinner from "../common/Spinner";
import CreateClubModal from "./CreateClubModal";
import { useStudioContext } from "../../hooks/useStudioContext";

export default function StudioSidebar() {
  const { clubs, loading, error, refresh, upsertClub } = useStudioContext();
  const [createOpen, setCreateOpen] = useState(false);
  const selectedUid = useMatch("/app/clubs/:uid/*")?.params.uid;
  const navigate = useNavigate();

  const handleCreated = (club) => {
    upsertClub(club);
    navigate(`/app/clubs/${club.uid}/chat`);
  };

  return (
    <aside className="surface-card p-4 sm:p-5" aria-label="Studio navigation">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Your circles</p>
          <h2 className="mt-1 font-display text-xl font-bold">My clubs</h2>
        </div>
        <Button
          variant="ghost"
          className="px-3"
          onClick={() => refresh().catch(() => {})}
          aria-label="Refresh your clubs"
        >
          Refresh
        </Button>
      </div>
      <Can perm="club.create">
        <Button className="mt-5 w-full" onClick={() => setCreateOpen(true)}>
          Create a club
        </Button>
      </Can>
      <nav className="mt-5 space-y-2" aria-label="Your PodClubs">
        <NavLink
          to="/app"
          end
          className={({ isActive }) => (
            `block rounded-xl px-3 py-3 text-sm font-semibold transition ${
              isActive ? "bg-plum/15 text-plum" : "hover:bg-paper"
            }`
          )}
        >
          Studio home
        </NavLink>
        {loading && <Spinner label="Loading clubs..." className="py-5" />}
        {error && (
          <div className="rounded-xl bg-[#9b3828]/10 p-3 text-sm text-[#9b3828]" role="alert">
            {error}
          </div>
        )}
        {!loading && !error && clubs.length === 0 && (
          <EmptyState
            title="No clubs yet"
            description="Create your first PodClub to get started."
            className="px-3 py-6"
          />
        )}
        {clubs.map((club) => {
          const active = selectedUid === club.uid;
          return (
            <NavLink
              key={club.uid}
              to={`/app/clubs/${club.uid}/chat`}
              aria-current={active ? "page" : undefined}
              className={() => (
                `block rounded-xl border px-3 py-3 transition ${
                  active
                    ? "border-tangerine/50 bg-tangerine/10"
                    : "border-transparent hover:border-line hover:bg-paper"
                }`
              )}
            >
              <span className="block truncate font-semibold">{club.name}</span>
              <span className="mt-2 flex items-center justify-between gap-2">
                <RoleChip role={club.my_role} className="min-h-6 px-2 py-0.5 text-[10px]" />
                <span className="text-xs text-ink-soft">
                  {club.member_count ?? 0} members
                </span>
              </span>
            </NavLink>
          );
        })}
      </nav>
      <Link
        to="/explore"
        className="mt-5 block rounded-xl px-3 py-3 text-sm font-semibold text-ink-soft hover:bg-paper hover:text-ink"
      >
        Explore public clubs
      </Link>
      <Can perm="club.create">
        <CreateClubModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      </Can>
    </aside>
  );
}
