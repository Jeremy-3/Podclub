import { useContext } from "react";
import { ClubContext, StudioContext } from "../context/studioContext";

export function useStudioContext() {
  const context = useContext(StudioContext);
  if (!context) {
    throw new Error("useStudioContext must be used within a StudioPage.");
  }
  return context;
}

export function useClubContext() {
  const context = useContext(ClubContext);
  if (!context) {
    throw new Error("useClubContext must be used within a ClubRoute.");
  }
  return context;
}
