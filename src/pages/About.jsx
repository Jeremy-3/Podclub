import {
  FaHeadphones,
  FaHeart,
  FaLightbulb,
  FaUsers,
} from "react-icons/fa";
import { Link } from "react-router-dom";

const values = [
  {
    icon: FaHeadphones,
    title: "Listen with curiosity",
    description:
      "Good conversations start with an open mind and the willingness to hear a new perspective.",
    color: "bg-[#f7e5d8] text-tangerine",
  },
  {
    icon: FaUsers,
    title: "Make room for everyone",
    description:
      "A great club feels welcoming. Different backgrounds make the discussion richer.",
    color: "bg-[#eee5ed] text-plum",
  },
  {
    icon: FaHeart,
    title: "Share what moves you",
    description:
      "A song, a story, a podcast episode—bring the things you love and let them start something.",
    color: "bg-[#e9ebdf] text-olive",
  },
];

function About() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
      <section className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <p className="eyebrow">A little about us</p>
          <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            More than what&apos;s playing.
            <span className="text-tangerine"> It&apos;s who you hear it with.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-ink-soft">
            PodClub is a home for people who love music, podcasts, and the
            conversations that happen after you press pause.
          </p>
          <Link to="/register" className="btn-primary mt-8">
            Find your people
          </Link>
        </div>

        <div className="relative min-h-[360px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#e7b28a] via-[#d9784e] to-plum p-8 sm:min-h-[440px] sm:p-12">
          <div className="absolute -right-12 -top-16 h-72 w-72 rounded-full border border-white/40" />
          <div className="absolute -right-2 -top-6 h-52 w-52 rounded-full border border-white/40" />
          <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full border border-white/25" />
          <div className="relative flex h-full min-h-[300px] flex-col justify-between text-white sm:min-h-[340px]">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/35 bg-white/15 text-2xl backdrop-blur">
              <FaHeadphones aria-hidden="true" />
            </span>
            <div className="max-w-md">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/75">
                The PodClub feeling
              </p>
              <p className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
                Come for the sound. Stay for the stories.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-20 border-t border-line pt-16 sm:mt-28 sm:pt-20">
        <div className="max-w-2xl">
          <p className="eyebrow">What we believe</p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
            Sound brings us in. Good company makes us stay.
          </h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {values.map(({ icon: Icon, title, description, color }, index) => (
            <article key={title} className="surface-card p-7 sm:p-8">
              <div className={`grid h-12 w-12 place-items-center rounded-2xl text-lg ${color}`}>
                <Icon aria-hidden="true" />
              </div>
              <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-ink-soft">
                0{index + 1}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold">{title}</h3>
              <p className="mt-4 leading-7 text-ink-soft">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-20 rounded-[2rem] border border-line bg-cream p-8 sm:mt-28 sm:p-12">
        <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <div className="flex items-center gap-3">
              <FaLightbulb className="text-tangerine" aria-hidden="true" />
              <p className="eyebrow">The simple idea</p>
            </div>
            <h2 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-4xl">
              Your next favorite thing might be something someone else loves.
            </h2>
          </div>
          <Link to="/register" className="btn-secondary">
            Start listening together
          </Link>
        </div>
      </section>
    </div>
  );
}

export default About;
