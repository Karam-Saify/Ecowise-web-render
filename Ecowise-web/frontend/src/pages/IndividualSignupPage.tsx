import { type FormEvent, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { registerIndividual, type IndividualProfileInput } from "../api/auth";
import { PublicAuthShell } from "../components/PublicAuthShell";
import { countryNameFromCode, getSortedCountryOptions } from "../lib/countryOptions";

type Step = 1 | 2 | 3;

const AVAILABILITY_OPTIONS = [
  { value: "", label: "Prefer not to say" },
  { value: "OPEN_TO_COLLAB", label: "Open to collaboration" },
  { value: "OPEN_TO_VOLUNTEER", label: "Open to volunteer work" },
  { value: "FOCUSED", label: "Focused on current projects" }
] as const;

const AVAILABILITY_CODE_TO_ID: Record<string, number> = {
  OPEN_TO_COLLAB: 13,
  OPEN_TO_VOLUNTEER: 14,
  FOCUSED: 15
};

function availabilityStatusForAPI(uiValue: string): number {
  if (uiValue === "") return 12;
  return AVAILABILITY_CODE_TO_ID[uiValue] ?? 12;
}

const MIN_DOB_ISO = "1900-01-01";

function toDateInputLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function validateDateOfBirth(dob: string): string | null {
  const trimmed = dob.trim();
  if (!trimmed) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return "Use the date picker or enter a valid date (year-month-day).";
  const [ys, ms, ds] = trimmed.split("-");
  const y = Number(ys), m = Number(ms), d = Number(ds);
  const today = new Date();
  if (y < 1900 || y > today.getFullYear()) return "Year must be between 1900 and today.";
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return "That date does not exist on the calendar.";
  const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
  if (date > endOfToday) return "Date of birth cannot be in the future.";
  return null;
}

function passwordOk(p: string): boolean {
  return p.length >= 8 && /[a-zA-Z]/.test(p) && /[0-9]/.test(p);
}

type ParsedOptionalUrl = { kind: "empty" } | { kind: "ok"; url: URL } | { kind: "error"; message: string };

function parseOptionalUrl(raw: string): ParsedOptionalUrl {
  const t = raw.trim();
  if (!t) return { kind: "empty" };
  const withScheme = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  let u: URL;
  try { u = new URL(withScheme); } catch { return { kind: "error", message: "Enter a valid URL (e.g. https://example.com)." }; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return { kind: "error", message: "Only http:// or https:// links are allowed." };
  const host = u.hostname.toLowerCase();
  if (!host || (host !== "localhost" && !host.includes("."))) return { kind: "error", message: "Use a full address with a domain." };
  return { kind: "ok", url: u };
}

function isLinkedInHostname(host: string): boolean {
  const h = host.toLowerCase();
  return h === "linkedin.com" || h.endsWith(".linkedin.com") || h === "linkedin.cn" || h.endsWith(".linkedin.cn");
}

function validateLinkedInUrl(raw: string): string | null {
  const p = parseOptionalUrl(raw);
  if (p.kind === "empty") return null;
  if (p.kind === "error") return `LinkedIn: ${p.message}`;
  if (!isLinkedInHostname(p.url.hostname)) return "LinkedIn URL must be on linkedin.com.";
  return null;
}

function validatePortfolioUrl(raw: string): string | null {
  const p = parseOptionalUrl(raw);
  if (p.kind === "empty") return null;
  if (p.kind === "error") return `Portfolio: ${p.message}`;
  return null;
}

type FieldErrors = {
  email?: string;
  password?: string;
  passwordConfirm?: string;
  first_name?: string;
  last_name?: string;
  countryCode?: string;
  city?: string;
  phone?: string;
  date_of_birth?: string;
  linkedin_url?: string;
  portfolio_url?: string;
};

type FormState = {
  email: string; password: string; passwordConfirm: string;
  phoneE164: string | undefined;
  first_name: string; last_name: string; countryCode: string; city: string;
  date_of_birth: string; headline: string; bio: string;
  linkedin_url: string; portfolio_url: string; availability_status: string;
};

const initialState: FormState = {
  email: "", password: "", passwordConfirm: "", phoneE164: undefined,
  first_name: "", last_name: "", countryCode: "", city: "",
  date_of_birth: "", headline: "", bio: "", linkedin_url: "", portfolio_url: "", availability_status: ""
};

function buildProfile(state: FormState): IndividualProfileInput {
  const profile: IndividualProfileInput = {
    first_name: state.first_name.trim(),
    last_name: state.last_name.trim(),
    country: countryNameFromCode(state.countryCode),
    city: state.city.trim()
  };
  if (state.date_of_birth.trim()) profile.date_of_birth = state.date_of_birth.trim();
  if (state.headline.trim()) profile.headline = state.headline.trim();
  if (state.bio.trim()) profile.bio = state.bio.trim();
  const li = parseOptionalUrl(state.linkedin_url);
  if (li.kind === "ok" && isLinkedInHostname(li.url.hostname)) profile.linkedin_url = li.url.href;
  const po = parseOptionalUrl(state.portfolio_url);
  if (po.kind === "ok") profile.portfolio_url = po.url.href;
  profile.availability_status = availabilityStatusForAPI(state.availability_status);
  return profile;
}

const STEP_LABELS = [{ n: 1, label: "Account" }, { n: 2, label: "Essentials" }, { n: 3, label: "Extras" }];

export function IndividualSignupPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [state, setState] = useState<FormState>(initialState);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const countryOptions = useMemo(() => getSortedCountryOptions(), []);
  const maxDobIso = toDateInputLocal(new Date());

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setState((s) => ({ ...s, [key]: value }));
    setFieldErrors((fe) => ({ ...fe, [key]: undefined }));
    setSubmitError(null);
  }

  function validateStep1(): FieldErrors {
    const errs: FieldErrors = {};
    if (!state.email.trim()) errs.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim())) errs.email = "Please enter a valid email address.";
    if (!state.password) errs.password = "Please choose a password.";
    else if (!passwordOk(state.password)) errs.password = "Password must be at least 8 characters and include a letter and a number.";
    if (!state.passwordConfirm) errs.passwordConfirm = "Please confirm your password.";
    else if (state.password !== state.passwordConfirm) errs.passwordConfirm = "Passwords do not match.";
    return errs;
  }

  function validateStep2(): FieldErrors {
    const errs: FieldErrors = {};
    if (!state.first_name.trim()) errs.first_name = "First name is required.";
    if (!state.last_name.trim()) errs.last_name = "Last name is required.";
    if (!state.countryCode) errs.countryCode = "Country is required.";
    if (!state.city.trim()) errs.city = "City is required.";
    if (state.phoneE164 && !isValidPhoneNumber(state.phoneE164)) errs.phone = "Please enter a valid phone number, or leave it blank.";
    const dobErr = validateDateOfBirth(state.date_of_birth);
    if (dobErr) errs.date_of_birth = dobErr;
    return errs;
  }

  function validateStep3(): FieldErrors {
    const errs: FieldErrors = {};
    const liErr = validateLinkedInUrl(state.linkedin_url);
    if (liErr) errs.linkedin_url = liErr;
    const poErr = validatePortfolioUrl(state.portfolio_url);
    if (poErr) errs.portfolio_url = poErr;
    return errs;
  }

  function next() {
    const errs = step === 1 ? validateStep1() : validateStep2();
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return; }
    setStep((s) => (s + 1) as Step);
  }

  function back() { setStep((s) => (s - 1) as Step); setFieldErrors({}); setSubmitError(null); }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = { ...validateStep1(), ...validateStep2(), ...validateStep3() };
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return; }
    setSubmitting(true); setSubmitError(null);
    try {
      await registerIndividual({
        email: state.email.trim(),
        password: state.password,
        phone_number: state.phoneE164?.trim() ?? "",
        profile: buildProfile(state)
      });
      navigate("/login", { replace: true, state: { registered: true, email: state.email.trim() } });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Registration failed.");
    } finally { setSubmitting(false); }
  }

  return (
    <PublicAuthShell
      backTo="/signup"
      backLabel="All signup options"
      eyebrow="Individual"
      title="Create a profile people can trust."
      subtitle="Set up your account, establish the essentials, and add the extra context that helps the right partners find you later."
      highlights={[
        { label: "Who this is for", value: "Individuals", text: "Volunteers, founders, specialists, and contributors entering the ecosystem as people rather than institutions." },
        { label: "What it unlocks", value: "Support and contribution", text: "After signup you can upvote proposals, express interest, and stay close to work where your help matters." },
        { label: "Why structure matters", value: "Future matching", text: "Structured enough to support stronger discovery and collaboration later." }
      ]}
      panelClassName="auth-shell__card--wide"
      footer={<p>Already registered? <Link to="/login">Sign in</Link></p>}
    >
      <div className="auth-form__eyebrow">Individual signup</div>
      <h2 className="auth-form__title">Create your profile</h2>
      <p className="auth-form__subtitle">A focused three-step flow: account, essentials, then optional context.</p>

      {/* Step progress */}
      <div className="auth-form__steps" role="group" aria-label="Signup progress">
        {STEP_LABELS.map(({ n, label }, idx) => (
          <span key={n} style={{ display: "contents" }}>
            <button
              type="button"
              className={`auth-form__step-dot${step > n ? " auth-form__step-dot--done" : step === n ? " auth-form__step-dot--active" : ""}`}
              onClick={() => { if (n < step) setStep(n as Step); }}
              disabled={n > step}
              aria-current={step === n ? "step" : undefined}
              aria-label={`Step ${n}: ${label}${step > n ? " (completed)" : step === n ? " (current)" : " (not yet reached)"}`}
            >
              {step > n ? "✓" : n}
            </button>
            {idx < STEP_LABELS.length - 1 && (
              <div className={`auth-form__step-line${step > n ? " auth-form__step-line--done" : ""}`} aria-hidden="true" />
            )}
          </span>
        ))}
      </div>

      <form className="auth-form__fields" onSubmit={onSubmit} noValidate>
        {submitError && <div className="auth-form__error" role="alert">{submitError}</div>}

        {step === 1 && (
          <>
            <div className="auth-form__section-label">Step 1 — Account access</div>

            <div className="field">
              <label htmlFor="ind-email" className="field__label field__label--req">Email</label>
              <input
                id="ind-email"
                type="email"
                autoComplete="email"
                className={`input${fieldErrors.email ? " input--error" : ""}`}
                value={state.email}
                onChange={(e) => update("email", e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "ind-email-err" : undefined}
              />
              {fieldErrors.email && <span id="ind-email-err" className="field__error" role="alert">{fieldErrors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="ind-pw" className="field__label field__label--req">Password</label>
              <input
                id="ind-pw"
                type="password"
                autoComplete="new-password"
                className={`input${fieldErrors.password ? " input--error" : ""}`}
                placeholder="At least 8 characters, include a number"
                value={state.password}
                onChange={(e) => update("password", e.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "ind-pw-err" : undefined}
              />
              {fieldErrors.password && <span id="ind-pw-err" className="field__error" role="alert">{fieldErrors.password}</span>}
            </div>

            <div className="field">
              <label htmlFor="ind-pw2" className="field__label field__label--req">Confirm password</label>
              <input
                id="ind-pw2"
                type="password"
                autoComplete="new-password"
                className={`input${fieldErrors.passwordConfirm ? " input--error" : ""}`}
                value={state.passwordConfirm}
                onChange={(e) => update("passwordConfirm", e.target.value)}
                aria-invalid={Boolean(fieldErrors.passwordConfirm)}
                aria-describedby={fieldErrors.passwordConfirm ? "ind-pw2-err" : undefined}
              />
              {fieldErrors.passwordConfirm && <span id="ind-pw2-err" className="field__error" role="alert">{fieldErrors.passwordConfirm}</span>}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="auth-form__section-label">Step 2 — Essentials</div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="ind-fn" className="field__label field__label--req">First name</label>
                <input
                  id="ind-fn"
                  type="text"
                  autoComplete="given-name"
                  className={`input${fieldErrors.first_name ? " input--error" : ""}`}
                  value={state.first_name}
                  onChange={(e) => update("first_name", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.first_name)}
                  aria-describedby={fieldErrors.first_name ? "ind-fn-err" : undefined}
                />
                {fieldErrors.first_name && <span id="ind-fn-err" className="field__error" role="alert">{fieldErrors.first_name}</span>}
              </div>
              <div className="field">
                <label htmlFor="ind-ln" className="field__label field__label--req">Last name</label>
                <input
                  id="ind-ln"
                  type="text"
                  autoComplete="family-name"
                  className={`input${fieldErrors.last_name ? " input--error" : ""}`}
                  value={state.last_name}
                  onChange={(e) => update("last_name", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.last_name)}
                  aria-describedby={fieldErrors.last_name ? "ind-ln-err" : undefined}
                />
                {fieldErrors.last_name && <span id="ind-ln-err" className="field__error" role="alert">{fieldErrors.last_name}</span>}
              </div>
            </div>

            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="ind-country" className="field__label field__label--req">Country</label>
                <select
                  id="ind-country"
                  className={`input${fieldErrors.countryCode ? " input--error" : ""}`}
                  value={state.countryCode}
                  onChange={(e) => update("countryCode", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.countryCode)}
                  aria-describedby={fieldErrors.countryCode ? "ind-country-err" : undefined}
                >
                  <option value="">Select country</option>
                  {countryOptions.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
                </select>
                {fieldErrors.countryCode && <span id="ind-country-err" className="field__error" role="alert">{fieldErrors.countryCode}</span>}
              </div>
              <div className="field">
                <label htmlFor="ind-city" className="field__label field__label--req">City</label>
                <input
                  id="ind-city"
                  type="text"
                  autoComplete="address-level2"
                  className={`input${fieldErrors.city ? " input--error" : ""}`}
                  value={state.city}
                  onChange={(e) => update("city", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.city)}
                  aria-describedby={fieldErrors.city ? "ind-city-err" : undefined}
                />
                {fieldErrors.city && <span id="ind-city-err" className="field__error" role="alert">{fieldErrors.city}</span>}
              </div>
            </div>

            <div className="field">
              <label htmlFor="ind-phone" className="field__label">Phone (optional)</label>
              <PhoneInput
                international
                defaultCountry="US"
                value={state.phoneE164}
                onChange={(v) => update("phoneE164", v)}
                className="PhoneInput"
                numberInputProps={{
                  id: "ind-phone",
                  autoComplete: "tel",
                  "aria-invalid": Boolean(fieldErrors.phone),
                  "aria-describedby": fieldErrors.phone ? "ind-phone-err" : undefined
                }}
              />
              {fieldErrors.phone && <span id="ind-phone-err" className="field__error" role="alert">{fieldErrors.phone}</span>}
            </div>

            <div className="field">
              <label htmlFor="ind-dob" className="field__label">Date of birth (optional)</label>
              <input
                id="ind-dob"
                type="date"
                min={MIN_DOB_ISO}
                max={maxDobIso}
                className={`input${fieldErrors.date_of_birth ? " input--error" : ""}`}
                value={state.date_of_birth}
                onChange={(e) => {
                  const el = e.target;
                  if (el.value === "" || el.validity.valid) update("date_of_birth", el.value);
                }}
                aria-invalid={Boolean(fieldErrors.date_of_birth)}
                aria-describedby={fieldErrors.date_of_birth ? "ind-dob-err" : undefined}
              />
              {fieldErrors.date_of_birth && <span id="ind-dob-err" className="field__error" role="alert">{fieldErrors.date_of_birth}</span>}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="auth-form__section-label">Step 3 — Optional context</div>
            <div className="field">
              <label htmlFor="ind-headline" className="field__label">Headline</label>
              <input
                id="ind-headline"
                type="text"
                className="input"
                placeholder="Climate researcher, builder, mentor"
                value={state.headline}
                onChange={(e) => update("headline", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ind-bio" className="field__label">Bio</label>
              <textarea
                id="ind-bio"
                className="input"
                rows={3}
                placeholder="A few lines about what you care about."
                value={state.bio}
                onChange={(e) => update("bio", e.target.value)}
              />
            </div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="ind-li" className="field__label">LinkedIn URL</label>
                <input
                  id="ind-li"
                  type="url"
                  className={`input${fieldErrors.linkedin_url ? " input--error" : ""}`}
                  placeholder="https://linkedin.com/in/…"
                  value={state.linkedin_url}
                  onChange={(e) => update("linkedin_url", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.linkedin_url)}
                  aria-describedby={fieldErrors.linkedin_url ? "ind-li-err" : undefined}
                />
                {fieldErrors.linkedin_url && <span id="ind-li-err" className="field__error" role="alert">{fieldErrors.linkedin_url}</span>}
              </div>
              <div className="field">
                <label htmlFor="ind-portfolio" className="field__label">Portfolio URL</label>
                <input
                  id="ind-portfolio"
                  type="url"
                  className={`input${fieldErrors.portfolio_url ? " input--error" : ""}`}
                  placeholder="https://your-site.com"
                  value={state.portfolio_url}
                  onChange={(e) => update("portfolio_url", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.portfolio_url)}
                  aria-describedby={fieldErrors.portfolio_url ? "ind-portfolio-err" : undefined}
                />
                {fieldErrors.portfolio_url && <span id="ind-portfolio-err" className="field__error" role="alert">{fieldErrors.portfolio_url}</span>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="ind-avail" className="field__label">Availability</label>
              <select
                id="ind-avail"
                className="input"
                value={state.availability_status}
                onChange={(e) => update("availability_status", e.target.value)}
              >
                {AVAILABILITY_OPTIONS.map((o) => <option key={o.value || "empty"} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </>
        )}

        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
          {step > 1 && (
            <button type="button" className="btn btn--secondary" onClick={back} disabled={submitting}>Back</button>
          )}
          {step < 3 && (
            <button type="button" className="btn btn--primary" style={{ flex: 1 }} onClick={next} disabled={submitting}>
              Continue
            </button>
          )}
          {step === 3 && (
            <button type="submit" className="btn btn--primary" style={{ flex: 1 }} disabled={submitting}>
              {submitting ? "Creating your account…" : "Create individual account"}
            </button>
          )}
        </div>
      </form>
    </PublicAuthShell>
  );
}
