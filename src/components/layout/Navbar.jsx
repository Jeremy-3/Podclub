import { useState } from "react";
import {
  FaBars,
  FaHeadphones,
  FaTimes,
} from "react-icons/fa";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Can from "../common/Can";
import { useAuth } from "../../hooks/useAuth";

const publicLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "Our story" },
];

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout, status } = useAuth();
  const isLoggedIn = Boolean(user);

  const closeMenu = () => setIsMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-medium transition ${
      isActive ? "bg-white text-plum shadow-sm" : "text-ink-soft hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/95 backdrop-blur-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8"
      >
        <Link
          to="/"
          onClick={closeMenu}
          className="group flex items-center gap-3"
          aria-label="PodClub home"
        >
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-tangerine text-white shadow-md transition group-hover:-rotate-6">
            <FaHeadphones aria-hidden="true" />
          </span>
          <span>
            <span className="block font-display text-xl font-bold leading-none tracking-tight">
              PodClub
            </span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-soft">
              Listen together
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {publicLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}
          {isLoggedIn ? (
            <>
              <NavLink to="/app" className={linkClass}>
                My studio
              </NavLink>
              <NavLink to="/profile" className={linkClass}>
                Profile
              </NavLink>
              <Can perm="users.view_all">
                <NavLink to="/admin" className={linkClass}>Admin</NavLink>
              </Can>
              <button
                type="button"
                onClick={handleLogout}
                className="ml-2 rounded-full px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-white hover:text-ink"
              >
                Log out
              </button>
            </>
          ) : status === "loading" ? null : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <Link to="/register" className="btn-primary ml-2 min-h-11 !px-5 !py-2.5 text-sm">
                Join the club
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-cream text-ink md:hidden"
        >
          {isMenuOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
        </button>
      </nav>

      {isMenuOpen && (
        <div className="border-t border-line bg-paper px-5 py-4 shadow-card md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {publicLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeMenu}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}
            {isLoggedIn ? (
              <>
                <NavLink
                  to="/app"
                  onClick={closeMenu}
                  className={linkClass}
                >
                  My studio
                </NavLink>
                <NavLink to="/profile" onClick={closeMenu} className={linkClass}>
                  Profile
                </NavLink>
                <Can perm="users.view_all">
                  <NavLink to="/admin" onClick={closeMenu} className={linkClass}>
                    Admin
                  </NavLink>
                </Can>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full px-4 py-3 text-left text-sm font-semibold text-ink-soft"
                >
                  Log out
                </button>
              </>
            ) : status === "loading" ? null : (
              <>
                <NavLink to="/login" onClick={closeMenu} className={linkClass}>
                  Log in
                </NavLink>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="btn-primary mt-2"
                >
                  Join the club
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
