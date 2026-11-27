import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { episodes } from "../../data/episodes";
import { AudioPlayerContext } from "./audioPlayerStore";

// React supplies children as part of the provider's element props.
// eslint-disable-next-line react/prop-types
export function AudioPlayerProvider({ children }) {
  const audioRef = useRef(null);
  const currentIndexRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const player = new Audio();
    player.preload = "none";
    audioRef.current = player;

    const updateTime = () => setCurrentTime(player.currentTime);
    const updateDuration = () => {
      setDuration(Number.isFinite(player.duration) ? player.duration : 0);
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      player.currentTime = 0;
    };
    const handleError = () => {
      if (currentIndexRef.current !== null) {
        setError("This episode couldn't be loaded. Please try again.");
        setIsPlaying(false);
      }
    };

    player.addEventListener("timeupdate", updateTime);
    player.addEventListener("loadedmetadata", updateDuration);
    player.addEventListener("durationchange", updateDuration);
    player.addEventListener("play", handlePlay);
    player.addEventListener("pause", handlePause);
    player.addEventListener("ended", handleEnded);
    player.addEventListener("error", handleError);

    return () => {
      player.pause();
      player.removeEventListener("timeupdate", updateTime);
      player.removeEventListener("loadedmetadata", updateDuration);
      player.removeEventListener("durationchange", updateDuration);
      player.removeEventListener("play", handlePlay);
      player.removeEventListener("pause", handlePause);
      player.removeEventListener("ended", handleEnded);
      player.removeEventListener("error", handleError);
      audioRef.current = null;
    };
  }, []);

  const playEpisode = useCallback(async (index) => {
    const player = audioRef.current;
    const episode = episodes[index];
    if (!player || !episode) return;

    setError("");
    if (currentIndexRef.current !== index) {
      player.pause();
      setIsPlaying(false);
      player.src = episode.audio;
      player.load();
      player.currentTime = 0;
      currentIndexRef.current = index;
      setCurrentIndex(index);
      setCurrentTime(0);
      setDuration(0);
    }

    try {
      await player.play();
    } catch {
      setIsPlaying(false);
      setError("This episode couldn't be played. Try again in a moment.");
    }
  }, []);

  const togglePlayback = useCallback(async () => {
    const player = audioRef.current;
    if (!player || currentIndexRef.current === null) return;

    if (player.paused) {
      setError("");
      try {
        await player.play();
      } catch {
        setIsPlaying(false);
        setError("This episode couldn't be played. Try again in a moment.");
      }
    } else {
      player.pause();
    }
  }, []);

  const skipEpisode = useCallback(
    (direction) => {
      if (currentIndexRef.current === null) return;
      const nextIndex =
        (currentIndexRef.current + direction + episodes.length) %
        episodes.length;
      playEpisode(nextIndex);
    },
    [playEpisode],
  );

  const seek = useCallback((time) => {
    const player = audioRef.current;
    if (!player || !Number.isFinite(time)) return;
    player.currentTime = time;
    setCurrentTime(time);
  }, []);

  const stopPlayback = useCallback(() => {
    const player = audioRef.current;
    if (player) {
      player.pause();
      player.removeAttribute("src");
      player.load();
    }
    currentIndexRef.current = null;
    setCurrentIndex(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setError("");
  }, []);

  return (
    <AudioPlayerContext.Provider
      value={{
        currentIndex,
        isPlaying,
        currentTime,
        duration,
        error,
        playEpisode,
        togglePlayback,
        skipEpisode,
        seek,
        stopPlayback,
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
}
