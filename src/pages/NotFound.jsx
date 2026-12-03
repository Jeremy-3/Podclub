import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[50vh] max-w-3xl place-items-center px-5 py-16 text-center">
      <div>
        <p className="eyebrow">404 · Lost in the library</p>
        <h1 className="mt-4 font-display text-4xl font-bold">This page isn’t here.</h1>
        <p className="mt-3 text-ink-soft">The link may be old, or the page may have moved.</p>
        <Link to="/" className="btn-primary mt-7">Back to PodClub</Link>
      </div>
    </main>
  );
}
