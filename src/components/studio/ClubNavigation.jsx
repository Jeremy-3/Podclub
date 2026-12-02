import { NavLink } from "react-router-dom";

const tabs = [
  ["chat", "Chat"],
  ["podcasts", "Podcasts"],
  ["episodes", "Episodes"],
  ["members", "Members"],
  ["settings", "Settings"],
];

export default function ClubNavigation({ uid }) {
  return (
    <nav className="mt-6 flex flex-wrap gap-2" aria-label="Club sections">
      {tabs.map(([path, label]) => (
        <NavLink
          key={path}
          to={`/app/clubs/${uid}/${path}`}
          className={({ isActive }) => (
            `min-h-11 rounded-full px-4 py-2 text-sm font-semibold transition ${
              isActive
                ? "bg-plum text-white"
                : "bg-paper text-ink-soft hover:bg-tangerine/15 hover:text-ink"
            }`
          )}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
