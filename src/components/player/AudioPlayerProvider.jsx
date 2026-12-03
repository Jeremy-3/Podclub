import { useCallback, useEffect, useRef, useState } from "react";
import { AudioPlayerContext } from "./audioPlayerStore";

export function AudioPlayerProvider({ children }) {
  const audioRef = useRef(null);
  const currentIndexRef = useRef(null);
  const queueRef = useRef([]);
  const currentEpisodeRef = useRef(null);
  const [queue, setQueue] = useState([]);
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

  const playEpisode = useCallback(async (episode, episodeQueue = [episode]) => {
    const player = audioRef.current;
    if (!player || !episode) return;

    const nextQueue = Array.isArray(episodeQueue) && episodeQueue.length
      ? [...episodeQueue]
      : [episode];
    let selectedIndex = nextQueue.findIndex((item) =>
      episode.uid && item.uid ? item.uid === episode.uid : item === episode
    );
    if (selectedIndex < 0) {
      nextQueue.push(episode);
      selectedIndex = nextQueue.length - 1;
    }

    const audioUrl = episode.audio_url || episode.audio;
    if (!audioUrl) {
      player.pause();
      setIsPlaying(false);
      setError("This episode does not have an audio file.");
      return;
    }

    setError("");
    queueRef.current = nextQueue;
    setQueue(nextQueue);
    const previousEpisode = currentEpisodeRef.current;
    const sameEpisode = episode.uid && previousEpisode?.uid
      ? episode.uid === previousEpisode.uid
      : episode === previousEpisode;
    if (!sameEpisode) {
      player.pause();
      player.src = audioUrl;
      player.load();
      player.currentTime = 0;
      setCurrentTime(0);
      setDuration(0);
    }
    currentEpisodeRef.current = episode;
    currentIndexRef.current = selectedIndex;
    setCurrentIndex(selectedIndex);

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

  const skipEpisode = useCallback((direction) => {
    const currentQueue = queueRef.current;
    if (currentIndexRef.current === null || currentQueue.length < 2) return;
    const nextIndex =
      (currentIndexRef.current + direction + currentQueue.length) % currentQueue.length;
    playEpisode(currentQueue[nextIndex], currentQueue);
  }, [playEpisode]);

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
    currentEpisodeRef.current = null;
    queueRef.current = [];
    setQueue([]);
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
        currentEpisode: currentIndex === null ? null : queue[currentIndex],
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
