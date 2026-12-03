import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import PersistentAudioPlayer from "./components/player/PersistentAudioPlayer";
import { AudioPlayerProvider } from "./components/player/AudioPlayerProvider";
import { ClubAccessProvider } from "./context/ClubAccessProvider";
import { useAudioPlayer } from "./components/player/audioPlayerStore";
import RequirePermission from "./components/common/RequirePermission";
import Spinner from "./components/common/Spinner";
import About from "./pages/About";
import Home from "./pages/Home";
import Invite from "./pages/Invite";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Explore from "./pages/Explore";
import NotFound from "./pages/NotFound";

const Studio = lazy(() => import("./pages/StudioPage"));
const AdminConsole = lazy(() => import("./pages/AdminDashboard"));
const Profile = lazy(() => import("./pages/Profile"));

function AppLayout() {
  const { currentIndex } = useAudioPlayer();

  return (
    <div className={`flex min-h-screen flex-col bg-paper text-ink ${currentIndex !== null ? "pb-28 sm:pb-24" : ""}`}>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<Spinner label="Loading PodClub…" fullPage />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/profile"
              element={
                <RequirePermission>
                  <Profile />
                </RequirePermission>
              }
            />
            <Route path="/about" element={<About />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/invite/:token" element={<Invite />} />
            <Route
              path="/app/*"
              element={
                <RequirePermission>
                  <Studio />
                </RequirePermission>
              }
            />
            <Route
              path="/admin/*"
              element={
                <RequirePermission perm="users.view_all">
                  <AdminConsole />
                </RequirePermission>
              }
            />
            <Route path="/userdashboard" element={<Navigate to="/app" replace />} />
            <Route path="/admindashboard" element={<Navigate to="/admin" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <PersistentAudioPlayer />
    </div>
  );
}

function App() {
  return (
    <AudioPlayerProvider>
      <ClubAccessProvider>
        <AppLayout />
      </ClubAccessProvider>
    </AudioPlayerProvider>
  );
}

export default App;
