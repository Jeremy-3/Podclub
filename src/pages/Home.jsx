import { useEffect, useRef, useState } from "react";
import {
  FaArrowDown,
  FaArrowRight,
  FaHeadphones,
  FaPause,
  FaPlay,
  FaRegComments,
  FaUsers,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import { episodes, formatTime } from "../data/episodes";
import { useAudioPlayer } from "../components/player/audioPlayerStore";
import video from "../assets/video.mp4";

function Home() {
  const {
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    error: audioError,
    playEpisode,
    togglePlayback,
    seek,
  } = useAudioPlayer();
  const videoRef = useRef(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState("");

  useEffect(() => {
    const player = videoRef.current;
    let active = true;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const saveData = navigator.connection?.saveData === true;

    if (!reducedMotion && !saveData) {
      player.src = video;
      player.load();
      player.play().catch(() => {
        if (active) {
          setVideoError("Tap play to start the background video.");
        }
      });
    }

    return () => {
      active = false;
      player.pause();
      player.removeAttribute("src");
      player.load();
    };
  }, []);

  const toggleBackgroundVideo = async () => {
    const player = videoRef.current;
    if (!player) return;

    setVideoError("");
    if (player.paused) {
      if (!player.hasAttribute("src")) {
        player.src = video;
        player.load();
      }

      try {
        await player.play();
      } catch {
        setVideoError("Background video couldn't be played. Please try again.");
      }
    } else {
      player.pause();
    }
  };

  return (
    <div className="overflow-hidden">
      <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:min-h-[690px] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12 lg:pb-24">
        <div className="home-hero-copy relative z-10 min-w-0">
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-tangerine" />
            A listening room for everyone
          </p>
          <h1 className="mt-6 max-w-3xl font-display text-5xl font-bold leading-[1.04] tracking-tight text-ink sm:text-6xl lg:text-5xl">
            Good listening.
            <br />
            <span className="text-tangerine">Better company.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-ink-soft sm:text-xl">
            Find your people, swap perspectives, and let great conversations
            take you somewhere new.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to="/register" className="btn-primary group">
              Find your PodClub
              <FaArrowRight
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
            <a href="#listen" className="btn-secondary">
              Listen to a sample <FaArrowDown aria-hidden="true" />
            </a>
          </div>
          <div className="mt-12 flex items-center gap-4 border-t border-line pt-6">
            <div className="flex -space-x-2">
              {["bg-plum", "bg-olive", "bg-tangerine"].map((tone, index) => (
                <span
                  key={tone}
                  className={`grid h-9 w-9 place-items-center rounded-full border-2 border-paper text-xs font-bold text-white ${tone}`}
                >
                  {["M", "J", "A"][index]}
                </span>
              ))}
            </div>
            <p className="text-sm text-ink-soft">
              Made for the curious, the chatty, and the good listeners.
            </p>
          </div>
        </div>

        <div className="relative mx-auto w-full min-w-0 max-w-[560px]">
          <div className="hero-orb absolute -left-8 top-12 h-32 w-32 rounded-full bg-cinematic-copper/25 blur-3xl" />
          <div className="hero-orb hero-orb--slow absolute -bottom-8 -right-8 h-40 w-40 rounded-full bg-cinematic-amber/25 blur-3xl" />
          <div className="home-video-frame group relative rounded-[2rem] border p-2 shadow-float sm:p-3">
            <div className="relative aspect-[1.16/1] overflow-hidden rounded-[1.45rem] bg-cinematic-carbon">
              <video
                ref={videoRef}
                aria-hidden="true"
                className={`home-video absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 group-hover:scale-[1.035] ${
                  videoReady ? "opacity-100" : "opacity-0"
                }`}
                muted
                loop
                playsInline
                preload="none"
                onLoadedData={() => setVideoReady(true)}
                onPlay={() => {
                  setIsVideoPlaying(true);
                  setVideoError("");
                }}
                onPause={() => setIsVideoPlaying(false)}
                onError={() => setVideoError("Background video couldn't be loaded.")}
              />
              <div className="home-video-overlay absolute inset-0" />
              <div className="absolute inset-x-5 top-5 flex items-center justify-between gap-3 sm:inset-x-7 sm:top-7">
                <span className="rounded-full border border-white/20 bg-cinematic-carbon/45 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/90 backdrop-blur-md">
                  PodClub sessions
                </span>
                <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isVideoPlaying ? "bg-[#d58c53]" : "bg-white/60"
                    }`}
                  />
                  {isVideoPlaying ? "In motion" : "Ready when you are"}
                </span>
              </div>
              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 sm:inset-x-7 sm:bottom-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d7b29a]">
                    Stories sound better together
                  </p>
                  <p className="mt-2 max-w-[17rem] font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                    Come closer to the conversation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleBackgroundVideo}
                  aria-label={
                    isVideoPlaying
                      ? "Pause background video"
                      : "Play background video"
                  }
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/25 bg-cinematic-carbon/60 text-white backdrop-blur-md transition hover:scale-105 hover:border-white/60 hover:bg-cinematic-espresso"
                >
                  {isVideoPlaying ? (
                    <FaPause aria-hidden="true" />
                  ) : (
                    <FaPlay className="ml-0.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
          {videoError && (
            <p role="status" className="mt-3 text-right text-xs text-ink-soft">
              {videoError}
            </p>
          )}
        </div>
      </section>

      <section className="border-y border-line bg-cream">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-7 sm:px-8 md:grid-cols-3">
          <div className="group -m-3 flex items-center gap-4 rounded-2xl p-3 transition duration-300 hover:bg-white hover:shadow-card">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#f7e5d8] text-tangerine transition duration-300 group-hover:-rotate-6 group-hover:scale-110">
              <FaHeadphones aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold">Listen with intention</p>
              <p className="mt-1 text-sm text-ink-soft">Discover new voices and ideas.</p>
            </div>
          </div>
          <div className="group -m-3 flex items-center gap-4 rounded-2xl p-3 transition duration-300 hover:bg-white hover:shadow-card">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#eee5ed] text-plum transition duration-300 group-hover:-rotate-6 group-hover:scale-110">
              <FaUsers aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold">Find your people</p>
              <p className="mt-1 text-sm text-ink-soft">Gather around what you love.</p>
            </div>
          </div>
          <div className="group -m-3 flex items-center gap-4 rounded-2xl p-3 transition duration-300 hover:bg-white hover:shadow-card">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e9ebdf] text-olive transition duration-300 group-hover:-rotate-6 group-hover:scale-110">
              <FaRegComments aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold">Keep the conversation going</p>
              <p className="mt-1 text-sm text-ink-soft">Good stories make great discussions.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="listen" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">A little taste of the good stuff</p>
            <h2 className="mt-4 max-w-2xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Start with a sample.
              <span className="text-plum"> Stay for the conversation.</span>
            </h2>
          </div>
          <p className="max-w-sm text-base leading-7 text-ink-soft">
            A few short listens to set the mood. The best part is what you
            discover together.
          </p>
        </div>

        {audioError && (
          <p role="status" className="mt-6 rounded-xl bg-[#fbe6df] px-4 py-3 text-sm text-[#8d351f]">
            {audioError}
          </p>
        )}

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {episodes.map((episode, index) => {
            const active = currentIndex === index;
            const progress = active && duration ? (currentTime / duration) * 100 : 0;
            return (
              <article
                key={episode.title}
                className="surface-card group overflow-hidden p-4 transition duration-300 hover:-translate-y-1 hover:border-plum/30 hover:shadow-float"
              >
                <div className={`relative flex aspect-[1.35/1] items-end overflow-hidden rounded-2xl bg-gradient-to-br ${episode.tone} p-5`}>
                  <div className="absolute -right-7 -top-8 h-44 w-44 rounded-full border border-white/30" />
                  <div className="absolute -right-2 -top-3 h-32 w-32 rounded-full border border-white/30" />
                  <div className="absolute right-8 top-8 grid h-16 w-16 place-items-center rounded-full bg-ink/90 text-cream shadow-lg transition duration-500 group-hover:rotate-12 group-hover:scale-110">
                    <FaHeadphones aria-hidden="true" />
                  </div>
                  <div className="relative">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
                      {episode.category}
                    </p>
                    <p className="mt-2 max-w-[14rem] font-display text-2xl font-bold leading-tight text-white">
                      {episode.title}
                    </p>
                  </div>
                </div>
                <div className="px-2 pb-2 pt-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{episode.host}</p>
                      <p className="mt-1 text-sm text-ink-soft">PodClub sample</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        active ? togglePlayback() : playEpisode(index)
                      }
                      aria-label={`${active && isPlaying ? "Pause" : "Play"} ${episode.title}`}
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-tangerine text-white shadow-md transition hover:scale-105 hover:bg-tangerine-dark"
                    >
                      {active && isPlaying ? (
                        <FaPause aria-hidden="true" />
                      ) : (
                        <FaPlay className="ml-0.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <div className="mt-5">
                    <input
                      aria-label={`Playback position for ${episode.title}`}
                      type="range"
                      min="0"
                      max={active && duration ? duration : 1}
                      value={active ? currentTime : 0}
                      disabled={!active || !duration}
                      onChange={(event) => seek(Number(event.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-tangerine"
                    />
                    <div className="mt-1 flex justify-between text-[11px] tabular-nums text-ink-soft">
                      <span>{active ? formatTime(currentTime) : "0:00"}</span>
                      <span>{active ? formatTime(duration) : "Preview"}</span>
                    </div>
                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
                      <div
                        className="h-full rounded-full bg-plum transition-[width]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
        <div className="relative overflow-hidden rounded-[2rem] bg-plum px-7 py-12 text-cream sm:px-12 sm:py-16">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-4 -top-12 h-48 w-48 rounded-full border border-white/10" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#edb48d]">
                Your seat is waiting
              </p>
              <h2 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
                There&apos;s a conversation with your name on it.
              </h2>
            </div>
            <Link to="/register" className="btn-primary shrink-0 !bg-cream !text-plum hover:!bg-[#f3dfd1]">
              Come on in <FaArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
