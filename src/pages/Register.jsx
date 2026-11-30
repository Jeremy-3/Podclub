import { useState } from "react";
import { FaArrowRight, FaHeadphones } from "react-icons/fa";
import { Link, useSearchParams } from "react-router-dom";
import { register as registerUser } from "../api/auth";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get("next");
  const loginPath = `/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const result = await registerUser({
        username: username.trim(),
        email: email.trim(),
        password,
      });
      setSuccessMessage(
        result.message || "Account created. You can now sign in."
      );
      setPassword("");
    } catch (requestError) {
      setError(requestError.message || "We couldn't create your account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-15rem)] max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[0.9fr_1fr] lg:py-20">
      <section className="relative hidden min-h-[520px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#e8ad82] via-tangerine to-plum p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-14 -top-16 h-72 w-72 rounded-full border border-white/30" />
        <div className="absolute -right-3 -top-5 h-52 w-52 rounded-full border border-white/30" />
        <span className="relative grid h-14 w-14 place-items-center rounded-2xl border border-white/40 bg-white/15 text-xl backdrop-blur">
          <FaHeadphones aria-hidden="true" />
        </span>
        <div className="relative max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/75">
            New voices. Familiar feeling.
          </p>
          <h1 className="mt-4 font-display text-5xl font-bold leading-tight">
            Find your kind of conversation.
          </h1>
          <p className="mt-5 leading-7 text-white/80">
            Bring your curiosity. We&apos;ll save you a place in the circle.
          </p>
        </div>
        <div className="relative flex items-center gap-3 border-t border-white/30 pt-5 text-sm text-white/80">
          <span className="h-2 w-2 rounded-full bg-[#f5d39a]" />
          Listening is better together.
        </div>
      </section>

      <section className="surface-card mx-auto w-full max-w-lg p-7 sm:p-10">
        <div className="mb-8">
          <p className="eyebrow">Pull up a chair</p>
          <h2 className="mt-3 font-display text-4xl font-bold">Join PodClub</h2>
          <p className="mt-2 text-ink-soft">
            A few details and you&apos;re in.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-[#e8b3a5] bg-[#fbe9e3] px-4 py-3 text-sm text-[#8d351f]"
          >
            {error}
          </div>
        )}
        {successMessage && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-[#b8c2a1] bg-[#edf0e7] px-4 py-3 text-sm text-[#465437]"
          >
            {successMessage}{" "}
            <Link to={loginPath} className="font-bold underline">
              Log in
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="username" className="mb-2 block text-sm font-semibold">
              Your name
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              minLength={3}
              maxLength={50}
              required
              className="field-control"
              placeholder="How should we call you?"
            />
          </div>
          <div>
            <label htmlFor="register-email" className="mb-2 block text-sm font-semibold">
              Email address
            </label>
            <input
              type="email"
              id="register-email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              className="field-control"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="register-password" className="mb-2 block text-sm font-semibold">
              Password
            </label>
            <input
              type="password"
              id="register-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
              className="field-control"
              placeholder="At least 8 characters"
            />
            <p className="mt-2 text-xs leading-5 text-ink-soft">
              Use at least 8 characters, including an uppercase letter, a
              lowercase letter, a number, and a special character.
            </p>
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? "Creating your account..." : "Create account"}
            {!isSubmitting && <FaArrowRight aria-hidden="true" />}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-ink-soft">
          Already a member?{" "}
          <Link to={loginPath} className="font-bold text-plum hover:text-tangerine">
            Sign in
          </Link>
        </p>
      </section>
    </div>
  );
}

export default Register;
