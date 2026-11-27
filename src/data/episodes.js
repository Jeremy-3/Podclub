import audio1 from "../assets/audio1.mp3";
import audio2 from "../assets/audio2.mp3";
import audio3 from "../assets/audio3.mp3";

export const episodes = [
  {
    title: "Homegrown firms to watch",
    category: "Ideas & ambition",
    host: "The long conversation",
    audio: audio1,
    tone: "from-[#f6c18a] via-[#ea7a45] to-[#a8432b]",
  },
  {
    title: "A quieter kind of success",
    category: "Life & work",
    host: "Good company",
    audio: audio2,
    tone: "from-[#d9c3cf] via-[#927085] to-[#4e3a58]",
  },
  {
    title: "Making room for wonder",
    category: "Culture & sound",
    host: "After the credits",
    audio: audio3,
    tone: "from-[#d4d8a6] via-[#8a9865] to-[#47573e]",
  },
];

export function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}
