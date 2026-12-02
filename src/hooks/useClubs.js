import { useCallback, useEffect, useRef, useState } from "react";
import { getPodClub, listPodClubs } from "../api/podclubs";

export function useClubs() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const clubsRef = useRef([]);

  const commitClubs = useCallback((update) => {
    setClubs((current) => {
      const next = typeof update === "function" ? update(current) : update;
      clubsRef.current = next;
      return next;
    });
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await listPodClubs({ mine: true, limit: 100 });
      const nextClubs = Array.isArray(response.data) ? response.data : [];
      commitClubs(nextClubs);
      return nextClubs;
    } catch (requestError) {
      setError(requestError.message || "Could not load your PodClubs.");
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, [commitClubs]);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const ensureClub = useCallback(async (uid) => {
    const cachedClub = clubsRef.current.find((club) => club.uid === uid);
    if (cachedClub) return cachedClub;

    const response = await getPodClub(uid);
    const club = response.data ?? response;
    if (!club?.uid) {
      throw new Error("The API returned an invalid PodClub.");
    }

    commitClubs((current) => (
      current.some((item) => item.uid === club.uid)
        ? current.map((item) => (item.uid === club.uid ? club : item))
        : [...current, club]
    ));
    return club;
  }, [commitClubs]);

  const upsertClub = useCallback((club) => {
    if (!club?.uid) return;
    commitClubs((current) => (
      current.some((item) => item.uid === club.uid)
        ? current.map((item) => (item.uid === club.uid ? club : item))
        : [club, ...current]
    ));
  }, [commitClubs]);

  const removeClub = useCallback((uid) => {
    commitClubs((current) => current.filter((club) => club.uid !== uid));
  }, [commitClubs]);

  return { clubs, loading, error, refresh, ensureClub, upsertClub, removeClub };
}
