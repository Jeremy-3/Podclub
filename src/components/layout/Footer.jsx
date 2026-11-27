import { FaHeadphones } from "react-icons/fa";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="border-t border-line bg-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-tangerine text-white">
              <FaHeadphones aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-bold">PodClub</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-ink-soft">
            A little more connection in every conversation. Find your people,
            press play, and make room for a new point of view.
          </p>
        </div>

        <div>
          <p className="eyebrow">Explore</p>
          <div className="mt-4 flex flex-col items-start gap-3 text-sm text-ink-soft">
            <Link className="transition hover:text-tangerine" to="/">
              Home
            </Link>
            <Link className="transition hover:text-tangerine" to="/about">
              Our story
            </Link>
            <Link className="transition hover:text-tangerine" to="/register">
              Join PodClub
            </Link>
          </div>
        </div>

        <div>
          <p className="eyebrow">Our small promise</p>
          <p className="mt-4 max-w-xs font-display text-2xl font-bold leading-snug text-plum">
            Good listening. Better company.
          </p>
          <p className="mt-3 text-sm leading-6 text-ink-soft">
            A space for the things you love and the people you have yet to meet.
          </p>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-ink-soft sm:px-8">
          © {new Date().getFullYear()} PodClub. Made for curious ears.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
