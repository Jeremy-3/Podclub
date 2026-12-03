import EmptyState from "../components/common/EmptyState";
import { Link } from "react-router-dom";

export default function Explore() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <p className="eyebrow">Browse the listening room</p>
      <h1 className="mt-4 font-display text-4xl font-bold">Explore PodClubs</h1>
      <EmptyState
        className="mt-8"
        title="Club discovery is the next step"
        description="Public club search, filters, and pagination will be connected in the studio phase."
        action={<Link to="/register" className="btn-primary">Create your account</Link>}
      />
    </main>
  );
}
