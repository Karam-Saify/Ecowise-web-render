import { type FormEvent, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { registerOrganization, type OrganizationProfileInput } from "../api/auth";
import { PublicAuthShell } from "../components/PublicAuthShell";
import { countryNameFromCode, getSortedCountryOptions } from "../lib/countryOptions";

type Step = 1 | 2 | 3;

const ORG_KINDS = ["NGO", "Startup", "Company", "University", "Other"] as const;
const TEAM_SIZES = ["1-5", "6-20", "21-50", "51-200", "200+"] as const;
const FOCUS_AREAS = ["Climate", "Education", "Health", "Infrastructure", "Water", "Energy"];
const CAPABILITIES = ["Research", "Delivery", "Operations", "Community engagement", "Data", "Training"];

type ParsedOptionalUrl = { kind: "empty" } | { kind: "ok"; url: URL } | { kind: "error"; message: string };

function passwordOk(p: string): boolean {
  return p.length >= 8 && /[a-zA-Z]/.test(p) && /[0-9]/.test(p);
}

function parseOptionalUrl(raw: string): ParsedOptionalUrl {
  const t = raw.trim();
  if (!t) return { kind: "empty" };
  const withScheme = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  let u: URL;
  try { u = new URL(withScheme); } catch { return { kind: "error", message: "Enter a valid URL (e.g. https://organization.org)." }; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return { kind: "error", message: "Only http:// or https:// links are allowed." };
  return { kind: "ok", url: u };
}

type FormState = {
  organization_name: string;
  organization_kind: string;
  registration_number: string;
  mission: string;
  website_url: string;
  focus_areas: string;
  team_size: string;
  years_operation: string;
  footprint_countries: string;
  past_categories: string;
  key_capabilities: string;
  contact_name: string;
  email: string;
  phoneE164: string | undefined;
  organization_logo: string;
  verification_document: string;
  password: string;
  passwordConfirm: string;
  countryCode: string;
  city: string;
};

const initialState: FormState = {
  organization_name: "",
  organization_kind: "",
  registration_number: "",
  mission: "",
  website_url: "",
  focus_areas: "",
  team_size: "",
  years_operation: "",
  footprint_countries: "",
  past_categories: "",
  key_capabilities: "",
  contact_name: "",
  email: "",
  phoneE164: undefined,
  organization_logo: "",
  verification_document: "",
  password: "",
  passwordConfirm: "",
  countryCode: "",
  city: ""
};

function buildProfile(state: FormState): OrganizationProfileInput {
  const profile: OrganizationProfileInput = {
    organization_name: state.organization_name.trim(),
    organization_kind: state.organization_kind.trim(),
    country: countryNameFromCode(state.countryCode),
    city: state.city.trim()
  };
  if (state.registration_number.trim()) profile.registration_number = state.registration_number.trim();
  if (state.mission.trim()) profile.mission = state.mission.trim();
  const website = parseOptionalUrl(state.website_url);
  if (website.kind === "ok") profile.website_url = website.url.href;
  if (state.key_capabilities.trim()) profile.implementation_capacity = state.key_capabilities.trim();
  if (state.years_operation.trim()) profile.founded_year = new Date().getFullYear() - Number(state.years_operation);
  return profile;
}

export function OrganizationSignupPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [state, setState] = useState<FormState>(initialState);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const countryOptions = useMemo(() => getSortedCountryOptions(), []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setState((s) => ({ ...s, [key]: value }));
    setError(null);
  }

  function validateStep1(): string | null {
    if (!state.organization_name.trim()) return "Organization name is required.";
    if (!state.organization_kind.trim()) return "Organization type is required.";
    if (!state.countryCode) return "Primary country is required.";
    if (!state.city.trim()) return "City is required.";
    const website = parseOptionalUrl(state.website_url);
    if (website.kind === "error") return `Website: ${website.message}`;
    return null;
  }

  function validateStep2(): string | null {
    if (!state.team_size.trim()) return "Team size is required.";
    if (!state.key_capabilities.trim()) return "Key capabilities are required.";
    return null;
  }

  function validateStep3(): string | null {
    if (!state.contact_name.trim()) return "Primary contact name is required.";
    if (!state.email.trim()) return "Contact email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim())) return "Please enter a valid contact email.";
    if (state.phoneE164 && !isValidPhoneNumber(state.phoneE164)) return "Please enter a valid contact phone.";
    if (!state.password) return "Please choose a password.";
    if (!passwordOk(state.password)) return "Password must be at least 8 characters and include a letter and a number.";
    if (state.password !== state.passwordConfirm) return "Passwords do not match yet.";
    return null;
  }

  function next() {
    const err = step === 1 ? validateStep1() : validateStep2();
    if (err) { setError(err); return; }
    setStep((s) => (s + 1) as Step);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validateStep1() ?? validateStep2() ?? validateStep3();
    if (err) { setError(err); return; }
    setSubmitting(true);
    setError(null);
    try {
      await registerOrganization({
        email: state.email.trim(),
        password: state.password,
        phone_number: state.phoneE164?.trim() ?? "",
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
      eyebrow="Organization"
      title="Register a team that looks credible from day one."
      subtitle="A three-step organization onboarding flow: profile, implementation capacity, then contact and verification."
      quote="Strong proposals start with strong organizational clarity."
      brandPatternLabel="Organization onboarding flow"
      highlights={[
        { label: "Step 1", value: "Profile", text: "Establish who the organization is and what it works on." },
        { label: "Step 2", value: "Capacity", text: "Make implementation strength easier to understand during review." },
        { label: "Step 3", value: "Verification", text: "Collect the contact and verification information needed for a cleaner backend handoff." }
      ]}
      panelClassName="auth-shell__card--wide"
      footer={<p>Already registered? <Link to="/login">Sign in</Link></p>}
    >
      <div className="auth-form__eyebrow">Organization signup</div>
      <h2 className="auth-form__title">Create organization account</h2>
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
            <div className="auth-form__section-label">Organization profile</div>
            <div className="field">
              <label htmlFor="org-name" className="field__label field__label--req">Organization name</label>
              <input id="org-name" className="input input--dark" value={state.organization_name} onChange={(e) => update("organization_name", e.target.value)} />
            </div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="org-kind" className="field__label field__label--req">Organization type</label>
                <select id="org-kind" className="input input--dark" value={state.organization_kind} onChange={(e) => update("organization_kind", e.target.value)}>
                  <option value="">Select type</option>
                  {ORG_KINDS.map((kind) => <option key={kind} value={kind}>{kind}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="org-reg" className="field__label">Registration number</label>
                <input id="org-reg" className="input input--dark" value={state.registration_number} onChange={(e) => update("registration_number", e.target.value)} />
              </div>
            </div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="org-country" className="field__label field__label--req">Primary country</label>
                <select id="org-country" className="input input--dark" value={state.countryCode} onChange={(e) => update("countryCode", e.target.value)}>
                  <option value="">Select country</option>
                  {countryOptions.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="org-city" className="field__label field__label--req">City</label>
                <input id="org-city" className="input input--dark" value={state.city} onChange={(e) => update("city", e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="org-website" className="field__label">Website URL</label>
              <input id="org-website" type="url" className="input input--dark" placeholder="https://organization.org" value={state.website_url} onChange={(e) => update("website_url", e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="org-mission" className="field__label">Mission statement</label>
              <textarea id="org-mission" className="input input--dark textarea" maxLength={500} value={state.mission} onChange={(e) => update("mission", e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="org-focus" className="field__label">Primary focus areas</label>
              <input id="org-focus" className="input input--dark" placeholder={FOCUS_AREAS.join(", ")} value={state.focus_areas} onChange={(e) => update("focus_areas", e.target.value)} />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="auth-form__section-label">Implementation capacity</div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="org-team" className="field__label field__label--req">Team size</label>
                <select id="org-team" className="input input--dark" value={state.team_size} onChange={(e) => update("team_size", e.target.value)}>
                  <option value="">Select size</option>
                  {TEAM_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="org-years" className="field__label">Years of operation</label>
                <input id="org-years" className="input input--dark" inputMode="numeric" value={state.years_operation} onChange={(e) => update("years_operation", e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="org-footprint" className="field__label">Geographic footprint</label>
              <input id="org-footprint" className="input input--dark" placeholder="Lebanon, France, Kenya" value={state.footprint_countries} onChange={(e) => update("footprint_countries", e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="org-project-cats" className="field__label">Past project categories</label>
              <input id="org-project-cats" className="input input--dark" placeholder="Climate adaptation, waste, education" value={state.past_categories} onChange={(e) => update("past_categories", e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="org-capabilities" className="field__label field__label--req">Key capabilities</label>
              <input id="org-capabilities" className="input input--dark" placeholder={CAPABILITIES.join(", ")} value={state.key_capabilities} onChange={(e) => update("key_capabilities", e.target.value)} />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="auth-form__section-label">Contact & verification</div>
            <div className="field">
              <label htmlFor="org-contact-name" className="field__label field__label--req">Primary contact name</label>
              <input id="org-contact-name" className="input input--dark" value={state.contact_name} onChange={(e) => update("contact_name", e.target.value)} />
            </div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="org-email" className="field__label field__label--req">Contact email</label>
                <input id="org-email" type="email" className="input input--dark" value={state.email} onChange={(e) => update("email", e.target.value)} />
              </div>
              <div className="field">
                <span className="field__label" id="org-phone-label">Contact phone</span>
                <PhoneInput
                  international
                  defaultCountry="US"
                  value={state.phoneE164}
                  onChange={(v) => update("phoneE164", v)}
                  className="PhoneInput PhoneInput--dark"
                  numberInputProps={{ "aria-labelledby": "org-phone-label", autoComplete: "tel" }}
                />
              </div>
            </div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="org-logo" className="field__label">Organization logo</label>
                <input id="org-logo" className="input input--dark" placeholder="logo.png" value={state.organization_logo} onChange={(e) => update("organization_logo", e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="org-verification" className="field__label">Verification document</label>
                <input id="org-verification" className="input input--dark" placeholder="registration_certificate.pdf" value={state.verification_document} onChange={(e) => update("verification_document", e.target.value)} />
              </div>
            </div>
            <div className="auth-form__row">
              <div className="field">
                <label htmlFor="org-password" className="field__label field__label--req">Create password</label>
                <input id="org-password" type="password" className="input input--dark" value={state.password} onChange={(e) => update("password", e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="org-password-confirm" className="field__label field__label--req">Confirm password</label>
                <input id="org-password-confirm" type="password" className="input input--dark" value={state.passwordConfirm} onChange={(e) => update("passwordConfirm", e.target.value)} />
              </div>
            </div>
          </>
        )}

        <div className="auth-wizard-actions">
          {step > 1 && <button type="button" className="btn btn--secondary" onClick={() => setStep((s) => (s - 1) as Step)} disabled={submitting}>Previous</button>}
          {step < 3 && <button type="button" className="btn btn--primary auth-wizard-actions__grow" onClick={next}>Continue</button>}
          {step === 3 && <button type="submit" className="btn btn--primary auth-wizard-actions__grow" disabled={submitting}>{submitting ? "Creating your account..." : "Create organization account"}</button>}
        </div>
      </form>
    </PublicAuthShell>
  );
}
