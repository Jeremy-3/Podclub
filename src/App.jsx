import { Route, Routes } from 'react-router-dom';


import Home from './pages/Home'
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import About from './pages/About';
import AdminDashboard from './pages/AdminDashboard';
import Invite from './pages/Invite';
import PersistentAudioPlayer from './components/player/PersistentAudioPlayer';
import { AudioPlayerProvider } from './components/player/AudioPlayerProvider';
import { useAudioPlayer } from './components/player/audioPlayerStore';

function AppLayout() {
  const { currentIndex } = useAudioPlayer();

  return (
    <div className={`flex min-h-screen flex-col bg-paper text-ink ${currentIndex !== null ? 'pb-28 sm:pb-24' : ''}`}>
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<About />} />
          <Route path="/userdashboard" element={<UserDashboard />} />
          <Route path="/admindashboard" element={<AdminDashboard />} />
          <Route path="/invite/:token" element={<Invite />} />
        </Routes>
      </main>
      <Footer />
      <PersistentAudioPlayer />
    </div>
  );
}

function App() {
  return (
    <AudioPlayerProvider>
      <AppLayout />
    </AudioPlayerProvider>
  );
}

export default App
