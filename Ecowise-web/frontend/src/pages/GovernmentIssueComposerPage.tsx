import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createGovernmentIssue,
  getGovernmentIssueById,
  updateGovernmentIssue,
  type GovernmentIssue
} from "../api/issues";
import { countryCodeFromName, countryNameFromCode, getSortedCountryOptions } from "../lib/countryOptions";
import { ProtectedAppShell } from "../components/ProtectedAppShell";

const STEPS = ["Basic info", "Details", "Requirements", "Review"] as const;
const COUNTRY_OPTIONS = getSortedCountryOptions();

type FormState = {
  title: string;
  summary: string;
  description: string;
  expected_outcomes: string;
  target_geography: string;
  countryCode: string;
  city: string;
  urgency_level: string;
};

const EMPTY_FORM: FormState = {
  title: "",
  summary: "",
  description: "",
  expected_outcomes: "",
  target_geography: "",
  countryCode: "",
  city: "",
  urgency_level: "3"
};

export function GovernmentIssueComposerPage() {
  const navigate = useNavigate();
  const { issueId } = useParams();
  const editing = Boolean(issueId);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editing || !issueId) return;
    setLoading(true);
    getGovernmentIssueById(Number(issueId))
      .then((issue: GovernmentIssue) => {
        setForm({
          title: String(issue.title ?? ""),
          summary: String(issue.summary ?? ""),
          description: String(issue.description ?? ""),
          expected_outcomes: String(issue.expected_outcomes ?? ""),
          target_geography: String(issue.target_geography ?? ""),
          countryCode: countryCodeFromName(String(issue.country ?? "")),
          city: String(issue.city ?? ""),
          urgency_level: String(issue.urgency_level ?? "3")
        });
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Unable to load issue.");
        setLoading(false);
      });
  }, [editing, issueId]);

  const completion = useMemo(() => Math.round(((step + 1) / STEPS.length) * 100), [step]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      setError("Title and description are required.");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title: form.title.trim(),
        summary: form.summary.trim() || undefined,
        description: form.description.trim(),
        expected_outcomes: form.expected_outcomes.trim() || undefined,
        target_geography: form.target_geography.trim() || undefined,
        country: form.countryCode ? countryNameFromCode(form.countryCode) : undefined,
        city: form.city.trim() || undefined,
        urgency_level: Number(form.urgency_level) || undefined
      };

      if (editing && issueId) {
        await updateGovernmentIssue({ id: Number(issueId), ...payload });
        navigate(`/issues/${issueId}`);
      } else {
        await createGovernmentIssue(payload);
        navigate("/issues");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save issue.");
      setBusy(false);
    }
  }

  return (
    <ProtectedAppShell
      eyebrow="Government operations"
      title={editing ? "Edit issue" : "Create new issue"}
      subtitle="Structure the public challenge clearly so proposal review and later delivery stay legible."
      actions={<Link to="/issues" className="btn btn--secondary btn--sm">Back to issues</Link>}
    >
      <div className="gov-page">
        <section className="gov-stepper card">
          <div className="gov-stepper__top">
            <strong>Progress: {completion}% complete</strong>
            <span>{STEPS[step]}</span>
          </div>
          <div className="ui-progress"><span className="ui-progress__fill" style={{ width: `${completion}%` }} /></div>
          <div className="gov-stepper__labels">
            {STEPS.map((item, index) => (
              <span key={item} className={index === step ? "is-active" : ""}>{item}</span>
            ))}
          </div>
        </section>

        {loading ? (
          <section className="card">Loading issue…</section>
        ) : (
          <form onSubmit={(event) => void handleSubmit(event)} className="gov-composer">
            {error ? <div className="auth-form__error">{error}</div> : null}

            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title">1. Basic information</div>
                <div className="auth-form__fields" style={{ marginTop: 18 }}>
                  <div className="field">
                    <label className="field__label field__label--req">Issue title</label>
                    <input className="input" value={form.title} onChange={(e) => setField("title", e.target.value)} placeholder="Urban Greening Initiative for Downtown District" />
                  </div>
                  <div className="field">
                    <label className="field__label">Summary</label>
                    <input className="input" value={form.summary} onChange={(e) => setField("summary", e.target.value)} />
                  </div>
                  <div className="auth-form__row">
                    <div className="field">
                      <label className="field__label">Country</label>
                      <select className="input" value={form.countryCode} onChange={(e) => setField("countryCode", e.target.value)}>
                        <option value="">Select country</option>
                        {COUNTRY_OPTIONS.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
                      </select>
                    </div>
                    <div className="field">
                      <label className="field__label">City</label>
                      <input className="input" value={form.city} onChange={(e) => setField("city", e.target.value)} />
                    </div>
                  </div>
                  <div className="field">
                    <label className="field__label">Urgency level</label>
                    <select className="input" value={form.urgency_level} onChange={(e) => setField("urgency_level", e.target.value)}>
                      <option value="1">Low</option>
                      <option value="2">Medium</option>
                      <option value="3">High</option>
                      <option value="4">Critical</option>
                    </select>
                  </div>
                </div>
              </div>
            </section>

            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title">2. Details</div>
                <div className="auth-form__fields" style={{ marginTop: 18 }}>
                  <div className="field">
                    <label className="field__label field__label--req">Description</label>
                    <textarea className="input" rows={6} value={form.description} onChange={(e) => setField("description", e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="field__label">Expected outcomes</label>
                    <textarea className="input" rows={4} value={form.expected_outcomes} onChange={(e) => setField("expected_outcomes", e.target.value)} placeholder="Outcome 1&#10;Outcome 2&#10;Outcome 3" />
                  </div>
                  <div className="field">
                    <label className="field__label">Geographic scope</label>
                    <input className="input" value={form.target_geography} onChange={(e) => setField("target_geography", e.target.value)} placeholder="Downtown district, coastal corridor, national program…" />
                  </div>
                </div>
              </div>
            </section>

            <section className="gov-action-bar">
              <button type="button" className="btn btn--ghost" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))}>Previous</button>
              <div className="gov-action-bar__right">
                <button type="button" className="btn btn--secondary" onClick={() => setStep((current) => Math.min(STEPS.length - 1, current + 1))}>Next</button>
                <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save issue" : "Create issue"}</button>
              </div>
            </section>
          </form>
        )}
      </div>
    </ProtectedAppShell>
  );
}
