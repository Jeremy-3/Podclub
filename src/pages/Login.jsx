import { useState } from "react";
import { FaArrowRight, FaEye, FaEyeSlash, FaHeadphones } from "react-icons/fa";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Input from "../components/common/Input";
import { useAuth } from "../hooks/useAuth";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const profile = await login(email.trim(), password);
      const requestedPath = searchParams.get("next");
      const safeNextPath =
        requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
          ? requestedPath
          : null;
      navigate(
        safeNextPath ||
          (profile.role === "admin" || profile.role === "super_admin"
            ? "/admin"
            : "/app"),
        { replace: true }
      );
    } catch (requestError) {
      setError(requestError.message || "We couldn't sign you in. Please try again.");
      setFieldErrors(requestError.fieldErrors || {});
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-15rem)] max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_0.8fr] lg:py-20">
      <section className="hidden max-w-xl lg:block">
        <p className="eyebrow">Good to have you back</p>
        <h1 className="mt-5 font-display text-6xl font-bold leading-[1.05] tracking-tight">
          Your seat in the conversation is waiting.
        </h1>
        <p className="mt-6 text-lg leading-8 text-ink-soft">
          Pick up where you left off, catch up with your people, and find
          something new to listen to.
        </p>
        <div className="mt-10 flex items-center gap-4 rounded-2xl border border-line bg-cream p-5">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-plum text-lg text-white">
            <FaHeadphones aria-hidden="true" />
          </span>
          <p className="font-display text-xl font-bold">
            A good conversation starts with a hello.
          </p>
        </div>
      </section>

      <section className="surface-card mx-auto w-full max-w-lg p-7 sm:p-10">
        <div className="mb-8">
          <p className="eyebrow">Welcome back</p>
          <h2 className="mt-3 font-display text-4xl font-bold">Log in</h2>
          <p className="mt-2 text-ink-soft">
            Your next good listen is just around the corner.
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

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            type="text"
            id="email"
            label="Email or username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="username"
            required
            error={fieldErrors.username || fieldErrors.email}
            placeholder="you@example.com"
          />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-semibold">
                Password
              </label>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "password-error" : undefined}
                className="field-control min-h-11 pr-12"
                placeholder="Your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink-soft transition hover:text-plum"
              >
                {showPassword ? (
                  <FaEyeSlash aria-hidden="true" />
                ) : (
                  <FaEye aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="password-error" className="mt-2 text-sm text-[#9b3828]">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? "Signing you in..." : "Sign in"}
            {!isSubmitting && <FaArrowRight aria-hidden="true" />}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-ink-soft">
          New to the club?{" "}
          <Link
            to={`/register${searchParams.has("next") ? `?next=${encodeURIComponent(searchParams.get("next"))}` : ""}`}
            className="font-bold text-plum hover:text-tangerine"
          >
            Make yourself at home
          </Link>
        </p>
      </section>
    </div>
  );
}

export default Login;
