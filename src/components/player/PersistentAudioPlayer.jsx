import {
  FaHeadphones,
  FaPause,
  FaPlay,
  FaStepBackward,
  FaStepForward,
  FaTimes,
} from "react-icons/fa";
import { episodes, formatTime } from "../../data/episodes";
import { useAudioPlayer } from "./audioPlayerStore";

function PersistentAudioPlayer() {
  const {
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    error,
    togglePlayback,
    skipEpisode,
    seek,
    stopPlayback,
  } = useAudioPlayer();

  if (currentIndex === null) return null;

  const episode = episodes[currentIndex];

  return (
    <div className="fixed inset-x-0 bottom-3 z-50 px-3 sm:bottom-5">
      <section
        aria-label="Persistent podcast player"
        className="dynamic-player mx-auto max-w-3xl overflow-hidden rounded-[1.6rem] border border-white/10 text-white shadow-[0_24px_70px_rgba(24,18,16,0.42)] backdrop-blur-xl"
      >
        <div className="flex items-center gap-3 px-3 pt-3 sm:gap-4 sm:px-5 sm:pt-4">
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${episode.tone} text-white shadow-lg`}
          >
            <FaHeadphones aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="hidden text-[10px] font-bold uppercase tracking-[0.2em] text-cinematic-copper sm:block">
              Now playing
            </p>
            <p className="truncate text-sm font-bold sm:mt-1">{episode.title}</p>
            <p className="truncate text-xs text-white/60">{episode.host}</p>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => skipEpisode(-1)}
              aria-label="Previous podcast"
              className="grid h-9 w-8 place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              <FaStepBackward aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={isPlaying ? "Pause podcast" : "Play podcast"}
              className="grid h-11 w-11 place-items-center rounded-full bg-cinematic-ember text-cinematic-carbon shadow-lg transition hover:scale-105 hover:bg-cinematic-flare"
            >
              {isPlaying ? (
                <FaPause aria-hidden="true" />
              ) : (
                <FaPlay className="ml-0.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => skipEpisode(1)}
              aria-label="Next podcast"
              className="grid h-9 w-8 place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              <FaStepForward aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={stopPlayback}
              aria-label="Stop and close podcast player"
              className="ml-1 grid h-8 w-8 place-items-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"
            >
              <FaTimes aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-4 pb-3 pt-2 sm:gap-3 sm:px-5 sm:pb-4">
          <span className="min-w-8 text-right text-[10px] tabular-nums text-white/55">
            {formatTime(currentTime)}
          </span>
          <input
            aria-label={`Playback position for ${episode.title}`}
            type="range"
            min="0"
            max={duration || 1}
            step="1"
            value={Math.min(currentTime, duration || 1)}
            disabled={!duration}
            onChange={(event) => seek(Number(event.target.value))}
            className="h-1 w-full cursor-pointer accent-tangerine disabled:cursor-wait"
          />
          <span className="min-w-8 text-[10px] tabular-nums text-white/55">
            {formatTime(duration)}
          </span>
        </div>

        {error && (
          <p role="status" className="px-5 pb-3 text-xs text-[#f4b390]">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}

export default PersistentAudioPlayer;
