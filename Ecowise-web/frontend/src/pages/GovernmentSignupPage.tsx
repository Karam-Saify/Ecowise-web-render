import { type FormEvent, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { registerGovernment, type GovernmentProfileInput } from "../api/auth";
import { PublicAuthShell } from "../components/PublicAuthShell";
import { countryNameFromCode, getSortedCountryOptions } from "../lib/countryOptions";

const GOV_LEVELS = ["NATIONAL", "STATE", "REGIONAL", "MUNICIPAL"] as const;
const VERIFY_METHODS = ["Email", "Phone"] as const;
type Step = 1 | 2 | 3;

type ParsedOptionalUrl = { kind: "empty" } | { kind: "ok"; url: URL } | { kind: "error"; message: string };

function passwordOk(p: string): boolean {
  return p.length >= 8 && /[a-zA-Z]/.test(p) && /[0-9]/.test(p);
}

function parseOptionalUrl(raw: string): ParsedOptionalUrl {
  const t = raw.trim();
  if (!t) return { kind: "empty" };
  const withScheme = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  let u: URL;
  try { u = new URL(withScheme); } catch { return { kind: "error", message: "Enter a valid URL (e.g. https://example.gov)." }; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return { kind: "error", message: "Only http:// or https:// links are allowed." };
  const host = u.hostname.toLowerCase();
  if (!host || (host !== "localhost" && !host.includes("."))) return { kind: "error", message: "Use a full address with a domain." };
  return { kind: "ok", url: u };
}

type FormState = {
  entity_name: string;
  government_level: string;
  department_name: string;
  jurisdiction_country_code: string;
  jurisdiction_region: string;
  website_url: string;
  official_contact_email: string;
  verification_document: string;
  verification_contact_name: string;
  verification_contact_phone: string | undefined;
  verification_method: string;
  email: string;
  password: string;
  passwordConfirm: string;
  acceptTerms: boolean;
  optInNews: boolean;
};

const initialState: FormState = {
  entity_name: "",
  government_level: "",
  department_name: "",
  jurisdiction_country_code: "",
  jurisdiction_region: "",
  website_url: "",
  official_contact_email: "",
  verification_document: "",
  verification_contact_name: "",
  verification_contact_phone: undefined,
  verification_method: "Email",
  email: "",
  password: "",
  passwordConfirm: "",
  acceptTerms: false,
  optInNews: false
};

function buildProfile(state: FormState): GovernmentProfileInput {
  const profile: GovernmentProfileInput = {
    entity_name: state.entity_name.trim(),
    government_level: state.government_level.trim(),
    jurisdiction_country: countryNameFromCode(state.jurisdiction_country_code)
  };
  if (state.department_name.trim()) profile.department_name = state.department_name.trim();
  if (state.jurisdiction_region.trim()) profile.jurisdiction_region = state.jurisdiction_region.trim();
  const website = parseOptionalUrl(state.website_url);
  if (website.kind === "ok") profile.website_url = website.url.href;
  return profile;
}

export function GovernmentSignupPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [state, setState] = useState<FormState>(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const countryOptions = useMemo(() => getSortedCountryOptions(), []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setState((s) => ({ ...s, [key]: value }));
    setError(null);
  }

  function validateStep1(): string | null {
    if (!state.government_level.trim()) return "Government level is required.";
    if (!state.entity_name.trim()) return "Entity or department name is required.";
    if (!state.jurisdiction_country_code) return "Jurisdiction country is required.";
    if (!state.official_contact_email.trim()) return "Official contact email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.official_contact_email.trim())) return "Please enter a valid official contact email.";
    const website = parseOptionalUrl(state.website_url);
    if (website.kind === "error") return `Website: ${website.message}`;
    return null;
  }

  function validateStep2(): string | null {
    if (!state.verification_document.trim()) return "Please provide the verification document name or reference.";
    if (!state.verification_contact_name.trim()) return "Verification contact name is required.";
    if (state.verification_contact_phone && !isValidPhoneNumber(state.verification_contact_phone)) return "Please enter a valid verification phone number.";
    return null;
  }

  function validateStep3(): string | null {
    if (!state.email.trim()) return "Admin email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim())) return "Please enter a valid admin email.";
    if (!state.password) return "Please choose a password.";
    if (!passwordOk(state.password)) return "Password must be at least 8 characters and include a letter and a number.";
    if (state.password !== state.passwordConfirm) return "Passwords do not match yet.";
    if (!state.acceptTerms) return "You must accept the terms to continue.";
    return null;
  }

  function next() {
    const err = step === 1 ? validateStep1() : validateStep2();
    if (err) { setError(err); return; }
    setStep((s) => (s + 1) as Step);
  }

  function back() {
    setStep((s) => (s - 1) as Step);
    setError(null);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validateStep1() ?? validateStep2() ?? validateStep3();
    if (err) { setError(err); return; }
    setSubmitting(true);
    setError(null);
    try {
      await registerGovernment({
        email: state.email.trim(),
        password: state.password,
        phone_number: state.verification_contact_phone?.trim() ?? "",
        profile: buildProfile(state)
      });
      navigate("/verification", { replace: true, state: { registered: true, email: state.email.trim() } });
    } catch (submitErr) {
      setError(submitErr instanceof Error ? submitErr.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PublicAuthShell
      backTo="/signup"
      backLabel="All signup options"
      eyebrow="Government"
      title="Set up a public-sector workspace with clarity."
      subtitle="A three-step flow for government teams: basic information, verification, then account setup."
      quote="Institutional trust starts with structured identity and verification."
      brandPatternLabel="Government onboarding flow"
      highlights={[
        { label: "Who this is for", value: "Public institutions", text: "National, regional, and municipal teams publishing issues and reviewing responses." },
        { label: "Why verification matters", value: "Trusted entry", text: "Verification makes the public-sector workspace more legible for everyone else in the ecosystem." },
        { label: "After signup", value: "Review and publish", text: "Move into verification review, then continue toward issue publishing and team setup." }
      ]}
      panelClassName="auth-shell__card--wide"
      footer={<p>Already registered? <Link to="/login">Sign in</Link></p>}
    >
      <div className="auth-form__eyebrow">Government signup</div>
      <h2 className="auth-form__title">Create government account</h2>
      <p className="auth-form__subtitle">Step {step} of 3</p>

      <div className="auth-form__steps">
        {[1, 2, 3].map((n, idx) => (
          <span key={n} style={{ display: "contents" }}>
            <button
              type="button"
              className={`auth-form__step-dot${step > n ? " auth-form__step-dot--done" : step === n ? " auth-form__step-dot--active" : ""}`}
              onClick={() => { if (n < step) setStep(n as Step); }}
              disabled={n > step}
            >
              {step > n ? "✓" : n}
            </button>
            {idx < 2 && <div className={`auth-form__step-line${step > n ? " auth-form__step-line--done" : ""}`} />}
          </span>
        ))}
      </div>

      <form className="auth-form__fields" onSubmit={onSubmit} noValidate>
        {error && <div className="auth-form__error" role="alert">{error}</div>}

        {step === 1 && (
          <>
            <div className="auth-form__section-label">Basic information</div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="gov-level" className="field__label field__label--req">Government level</label>
                <select id="gov-level" className="input input--dark" value={state.government_level} onChange={(e) => update("government_level", e.target.value)}>
                  <option value="">Select level</option>
                  {GOV_LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="gov-entity" className="field__label field__label--req">Entity or department name</label>
                <input id="gov-entity" className="input input--dark" value={state.entity_name} onChange={(e) => update("entity_name", e.target.value)} />
              </div>
            </div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="gov-country" className="field__label field__label--req">Jurisdiction country</label>
                <select id="gov-country" className="input input--dark" value={state.jurisdiction_country_code} onChange={(e) => update("jurisdiction_country_code", e.target.value)}>
                  <option value="">Select country</option>
                  {countryOptions.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="gov-region" className="field__label">Jurisdiction region or state</label>
                <input id="gov-region" className="input input--dark" value={state.jurisdiction_region} onChange={(e) => update("jurisdiction_region", e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="gov-website" className="field__label">Official website URL</label>
              <input id="gov-website" type="url" className="input input--dark" placeholder="https://example.gov" value={state.website_url} onChange={(e) => update("website_url", e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="gov-official-email" className="field__label field__label--req">Official contact email</label>
              <input id="gov-official-email" type="email" className="input input--dark" value={state.official_contact_email} onChange={(e) => update("official_contact_email", e.target.value)} />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="auth-form__section-label">Verification</div>
            <div className="field">
              <label htmlFor="gov-document" className="field__label field__label--req">Official document upload</label>
              <input id="gov-document" className="input input--dark" placeholder="authorization_letter.pdf" value={state.verification_document} onChange={(e) => update("verification_document", e.target.value)} />
              <span className="field__hint">Use the document name for now. File upload wiring can connect directly to backend storage next.</span>
            </div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="gov-vname" className="field__label field__label--req">Verification contact name</label>
                <input id="gov-vname" className="input input--dark" value={state.verification_contact_name} onChange={(e) => update("verification_contact_name", e.target.value)} />
              </div>
              <div className="field">
                <span className="field__label" id="gov-vphone-label">Verification contact phone</span>
                <PhoneInput
                  international
                  defaultCountry="US"
                  value={state.verification_contact_phone}
                  onChange={(v) => update("verification_contact_phone", v)}
                  className="PhoneInput PhoneInput--dark"
                  numberInputProps={{ "aria-labelledby": "gov-vphone-label", autoComplete: "tel" }}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="gov-method" className="field__label">Preferred verification method</label>
              <select id="gov-method" className="input input--dark" value={state.verification_method} onChange={(e) => update("verification_method", e.target.value)}>
                {VERIFY_METHODS.map((method) => <option key={method} value={method}>{method}</option>)}
              </select>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="auth-form__section-label">Account setup</div>
            <div className="field">
              <label htmlFor="gov-email" className="field__label field__label--req">Admin email</label>
              <input id="gov-email" type="email" className="input input--dark" value={state.email} onChange={(e) => update("email", e.target.value)} />
            </div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="gov-password" className="field__label field__label--req">Create password</label>
                <input id="gov-password" type="password" className="input input--dark" value={state.password} onChange={(e) => update("password", e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="gov-password-confirm" className="field__label field__label--req">Confirm password</label>
                <input id="gov-password-confirm" type="password" className="input input--dark" value={state.passwordConfirm} onChange={(e) => update("passwordConfirm", e.target.value)} />
              </div>
            </div>
            <div className="auth-password-strength">
              <span>Password strength</span>
              <div className="auth-password-strength__bar"><span style={{ width: `${Math.min(100, state.password.length * 10)}%` }} /></div>
            </div>
            <label className="auth-checkbox">
              <input type="checkbox" checked={state.acceptTerms} onChange={(e) => update("acceptTerms", e.target.checked)} />
              <span>I accept the terms and verification process.</span>
            </label>
            <label className="auth-checkbox">
              <input type="checkbox" checked={state.optInNews} onChange={(e) => update("optInNews", e.target.checked)} />
              <span>Send occasional product updates.</span>
            </label>
          </>
        )}

        <div className="auth-wizard-actions">
          {step > 1 && <button type="button" className="btn btn--secondary" onClick={back} disabled={submitting}>Previous</button>}
          {step < 3 && <button type="button" className="btn btn--primary auth-wizard-actions__grow" onClick={next}>Continue</button>}
          {step === 3 && <button type="submit" className="btn btn--primary auth-wizard-actions__grow" disabled={submitting}>{submitting ? "Creating your account..." : "Create Government Account"}</button>}
        </div>
      </form>
    </PublicAuthShell>
  );
}
