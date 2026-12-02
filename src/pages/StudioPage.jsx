import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import Spinner from "../components/common/Spinner";
import StudioSidebar from "../components/studio/StudioSidebar";
import { StudioContext } from "../context/studioContext";
import { useClubs } from "../hooks/useClubs";
import { useStudioContext } from "../hooks/useStudioContext";
import NotFound from "./NotFound";

const ClubRoute = lazy(() => import("../components/studio/ClubRoute"));
const ClubSettings = lazy(() => import("../components/studio/ClubSettings"));
const MembersTab = lazy(() => import("../components/studio/MembersTab"));

function StudioHome() {
  const { clubs, loading, error } = useStudioContext();

  return (
    <section className="surface-card p-6 sm:p-8">
      <p className="eyebrow">Your listening room</p>
      <h2 className="mt-3 font-display text-3xl font-bold">
        Pick a PodClub to tune in.
      </h2>
      <p className="mt-3 max-w-xl leading-7 text-ink-soft">
        Choose a club from the sidebar, or create one to start your own
        conversation.
      </p>
      {!loading && !error && clubs.length === 0 && (
        <EmptyState
          className="mt-7"
          title="Your first circle starts here."
          description="Create a PodClub and invite people into the conversation."
        />
      )}
    </section>
  );
}

function PhasePlaceholder({ title, description }) {
  return (
    <EmptyState
      title={title}
      description={description}
      className="min-h-64 bg-cream"
    />
  );
}

export default function StudioPage() {
  const studio = useClubs();

  return (
    <StudioContext.Provider value={studio}>
      <div className="club-workspace min-h-[calc(100vh-4.25rem)] px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-7xl">
          <header className="mb-7">
            <p className="eyebrow">Your listening room</p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">
              My studio
            </h1>
          </header>
          <div className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <StudioSidebar />
            <main className="min-w-0">
              <Suspense fallback={<Spinner label="Loading your studio..." />}>
                <Routes>
                  <Route index element={<StudioHome />} />
                  <Route path="clubs/:uid" element={<ClubRoute />}>
                    <Route index element={<Navigate to="chat" replace />} />
                    <Route
                      path="chat"
                      element={
                        <PhasePlaceholder
                          title="Chat is being upgraded."
                          description="The live chat, message history and moderation controls are coming in the chat phase."
                        />
                      }
                    />
                    <Route
                      path="podcasts"
                      element={
                        <PhasePlaceholder
                          title="Podcasts and episodes are next."
                          description="The podcast library and media uploads are being added in the podcast phase."
                        />
                      }
                    />
                    <Route path="members" element={<MembersTab />} />
                    <Route path="settings" element={<ClubSettings />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </main>
          </div>
        </div>
      </div>
    </StudioContext.Provider>
  );
}
