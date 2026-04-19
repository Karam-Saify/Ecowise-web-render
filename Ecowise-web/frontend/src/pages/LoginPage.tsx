import { type FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { login } from "../api/auth";
import { useAuth } from "../auth/AuthContext";
import { PublicAuthShell } from "../components/PublicAuthShell";
import { enablePreviewMode, isSessionValid, saveSession } from "../lib/session";

function isValidEmail(value: string): boolean {
  const v = value.trim();
  if (!v) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

type LoginLocationState = { registered?: boolean; email?: string };

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const sessionExpired = searchParams.get("session") === "expired";
  const state = location.state as LoginLocationState | null;
  const justRegistered = Boolean(state?.registered);

  useEffect(() => {
    if (isSessionValid()) navigate("/dashboard", { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (state?.email) setEmail(state.email);
  }, [state?.email]);

  function validate(): boolean {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = "Email is required";
    else if (!isValidEmail(email)) next.email = "Enter a valid email address";
    if (!password) next.password = "Password is required";
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await login(email, password);
      saveSession(data);
      refresh();
      navigate("/dashboard", { replace: true, state: { rememberMe } });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handlePreviewLaunch() {
    enablePreviewMode();
    refresh();
    navigate("/dashboard", { replace: true });
  }

  return (
    <PublicAuthShell
      backTo="/"
      backLabel="Back to home"
      eyebrow="Access"
      title="Return to the live coordination workspace."
      subtitle="Sign in to continue reviewing issues, managing proposals, and keeping momentum visible across government, organization, and individual roles."
      quote="Connecting public-sector needs with credible solutions."
      brandPatternLabel="Abstract ecosystem pattern"
      highlights={[
        {
          label: "Live now",
          value: "Issue marketplace",
          text: "Government issues, organization proposals, individual upvotes, and contributor interest already shape the product foundation."
        },
        {
          label: "Preview option",
          value: "Cloud workspace demo",
          text: "You can open a frontend-only walkthrough immediately if the backend is not connected yet."
        },
        {
          label: "Next horizon",
          value: "Projects and matching",
          text: "The same shell is being prepared for deeper project intelligence and explainable recommendations next."
        }
      ]}
      footer={
        <p>
          New here? <Link to="/signup">Create an account</Link>
          {" · "}
          <Link to="/">About Ecowise</Link>
        </p>
      }
    >
      <div className="auth-form__eyebrow">Welcome back</div>
      <h2 className="auth-form__title">Sign in to Ecowise</h2>
      <p className="auth-form__subtitle">
        Continue into your role-aware workspace with the same account you used during signup.
      </p>

      {sessionExpired && (
        <div className="auth-form__info" role="status">
          Your session expired. Please sign in again.
        </div>
      )}

      {justRegistered && (
        <div className="auth-form__success" role="status">
          Your account is ready. Sign in with the password you chose.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="auth-form__fields">
        <div className="field">
          <label htmlFor="login-email" className="field__label field__label--req">Email</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            className={`input input--dark${fieldErrors.email ? " input--error" : ""}`}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((c) => ({ ...c, email: undefined }));
            }}
            disabled={loading}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "login-email-err" : undefined}
          />
          {fieldErrors.email && <span id="login-email-err" className="field__error" role="alert">{fieldErrors.email}</span>}
        </div>

        <div className="field">
          <label htmlFor="login-password" className="field__label field__label--req">Password</label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            className={`input input--dark${fieldErrors.password ? " input--error" : ""}`}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((c) => ({ ...c, password: undefined }));
            }}
            disabled={loading}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? "login-password-err" : undefined}
          />
          {fieldErrors.password && <span id="login-password-err" className="field__error" role="alert">{fieldErrors.password}</span>}
        </div>

        <div className="auth-inline-row">
          <label className="auth-checkbox">
            <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} disabled={loading} />
            <span>Remember me</span>
          </label>
          <Link to="/contact" className="auth-inline-link">Forgot password?</Link>
        </div>

        {submitError && <div className="auth-form__error" role="alert">{submitError}</div>}

        <button type="submit" className="btn btn--primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <div className="auth-form__divider">or continue with</div>

        <div className="auth-social-grid">
          <button type="button" className="btn btn--secondary auth-social-btn" disabled={loading}>Google</button>
          <button type="button" className="btn btn--secondary auth-social-btn" disabled={loading}>Microsoft</button>
          <button type="button" className="btn btn--secondary auth-social-btn" disabled={loading}>LinkedIn</button>
        </div>

        <button
          type="button"
          className="btn btn--secondary"
          style={{ width: "100%", justifyContent: "center" }}
          onClick={handlePreviewLaunch}
          disabled={loading}
        >
          Explore cloud preview instead
        </button>
      </form>
    </PublicAuthShell>
  );
}
