import { useContext } from "react";
import { ClubAccessContext } from "../context/clubAccessContext";

export function useClubAccess() {
  const context = useContext(ClubAccessContext);
  if (!context) {
    throw new Error("useClubAccess must be used within a ClubAccessProvider.");
  }
  return context;
}
