import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  createIssueSolution,
  getGovernmentIssueById,
  getIssueSolutionById,
  updateIssueSolution,
  type GovernmentIssue,
  type IssueSolution
} from "../api/issues";
import { ProtectedAppShell } from "../components/ProtectedAppShell";

const STEPS = ["Overview", "Approach", "Team", "Budget", "Review"] as const;

type Phase = {
  title: string;
  duration: string;
  activities: string[];
  deliverables: string[];
};

const EMPTY_PHASE: Phase = {
  title: "Discovery & assessment",
  duration: "3 months",
  activities: ["Stakeholder interviews", "Context scan"],
  deliverables: ["Assessment brief"]
};

export function ProposalBuilderPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const issueId = Number(searchParams.get("issueId") ?? 0);
  const proposalId = Number(searchParams.get("proposalId") ?? 0);
  const editing = Number.isFinite(proposalId) && proposalId > 0;
  const [issue, setIssue] = useState<GovernmentIssue | null>(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [methodology, setMethodology] = useState("");
  const [team, setTeam] = useState("Cross-functional delivery team with climate, operations, and engagement leads.");
  const [budgetAmount, setBudgetAmount] = useState("750000");
  const [budgetCurrency, setBudgetCurrency] = useState("USD");
  const [timeline, setTimeline] = useState("16 months");
  const [phases, setPhases] = useState<Phase[]>([EMPTY_PHASE]);

  useEffect(() => {
    if (issueId > 0) {
      getGovernmentIssueById(issueId).then(setIssue).catch(() => undefined);
    }
    if (editing) {
      getIssueSolutionById(proposalId)
        .then((solution: IssueSolution) => {
          setTitle(String(solution.title ?? ""));
          setSummary(String(solution.summary ?? ""));
          setMethodology(String(solution.proposal_description ?? ""));
          setTimeline(String(solution.proposed_timeline ?? "16 months"));
          setBudgetAmount(String(solution.estimated_budget_amount ?? "750000"));
          setBudgetCurrency(String(solution.estimated_budget_currency ?? "USD"));
        })
        .catch(() => undefined);
    }
  }, [issueId, editing, proposalId]);

  const completion = useMemo(() => Math.round(((step + 1) / STEPS.length) * 100), [step]);

  function updatePhase(index: number, next: Phase) {
    setPhases((current) => current.map((phase, phaseIndex) => phaseIndex === index ? next : phase));
  }

  function addPhase() {
    setPhases((current) => [...current, { ...EMPTY_PHASE, title: `Phase ${current.length + 1}` }]);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!issueId || !title.trim() || !summary.trim() || !methodology.trim()) {
      setError("Issue, title, summary, and methodology are required.");
      return;
    }
    setBusy(true);
    setError(null);
    const payload = {
      title: title.trim(),
      summary: summary.trim(),
      proposal_description: methodology.trim(),
      implementation_approach: `${team}\n\n${phases.map((phase) => `${phase.title} — ${phase.duration}\nActivities: ${phase.activities.join(", ")}\nDeliverables: ${phase.deliverables.join(", ")}`).join("\n\n")}`,
      estimated_budget_amount: budgetAmount.trim(),
      estimated_budget_currency: budgetCurrency.trim(),
      proposed_timeline: timeline.trim()
    };
    try {
      if (editing) {
        await updateIssueSolution({ id: proposalId, ...payload });
      } else {
        await createIssueSolution({ issue_id: issueId, ...payload });
      }
      navigate("/organization/proposals");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save proposal.");
      setBusy(false);
    }
  }

  return (
    <ProtectedAppShell
      eyebrow="Organization operations"
      title="Proposal builder"
      subtitle={`Creating proposal for: ${issue ? String(issue.title ?? "Selected issue") : "selected issue"}`}
      actions={<button className="btn btn--secondary btn--sm">Save draft</button>}
    >
      <form className="org-page" onSubmit={(event) => void handleSubmit(event)}>
        <section className="gov-stepper card">
          <div className="gov-stepper__top">
            <strong>Progress: {completion}% complete</strong>
            <span>{STEPS[step]}</span>
          </div>
          <div className="ui-progress"><span className="ui-progress__fill" style={{ width: `${completion}%` }} /></div>
          <div className="gov-stepper__labels">
            {STEPS.map((item, index) => <span key={item} className={index === step ? "is-active" : ""}>{item}</span>)}
          </div>
        </section>

        {error ? <div className="auth-form__error">{error}</div> : null}

        <div className="org-builder-grid">
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">1. Executive summary</div>
              <div className="auth-form__fields" style={{ marginTop: 18 }}>
                <div className="field">
                  <label className="field__label field__label--req">Proposal title</label>
                  <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} />
                </div>
                <div className="field">
                  <label className="field__label field__label--req">Summary</label>
                  <textarea className="input" rows={4} value={summary} onChange={(event) => setSummary(event.target.value)} />
                </div>
              </div>
            </div>

            <div className="settings-panel__section">
              <div className="dashboard__section-title">2. Approach</div>
              <div className="auth-form__fields" style={{ marginTop: 18 }}>
                <div className="field">
                  <label className="field__label field__label--req">Methodology</label>
                  <textarea className="input" rows={6} value={methodology} onChange={(event) => setMethodology(event.target.value)} />
                </div>

                {phases.map((phase, index) => (
                  <div key={`${phase.title}-${index}`} className="org-phase-card">
                    <div className="org-phase-card__header">
                      <strong>{phase.title}</strong>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPhases((current) => current.filter((_, phaseIndex) => phaseIndex !== index))}>Remove phase</button>
                    </div>
                    <div className="auth-form__row">
                      <div className="field">
                        <label className="field__label">Phase title</label>
                        <input className="input" value={phase.title} onChange={(event) => updatePhase(index, { ...phase, title: event.target.value })} />
                      </div>
                      <div className="field">
                        <label className="field__label">Duration</label>
                        <input className="input" value={phase.duration} onChange={(event) => updatePhase(index, { ...phase, duration: event.target.value })} />
                      </div>
                    </div>
                    <div className="field">
                      <label className="field__label">Activities</label>
                      <textarea className="input" rows={3} value={phase.activities.join("\n")} onChange={(event) => updatePhase(index, { ...phase, activities: event.target.value.split("\n").filter(Boolean) })} />
                    </div>
                    <div className="field">
                      <label className="field__label">Deliverables</label>
                      <textarea className="input" rows={3} value={phase.deliverables.join("\n")} onChange={(event) => updatePhase(index, { ...phase, deliverables: event.target.value.split("\n").filter(Boolean) })} />
                    </div>
                  </div>
                ))}

                <button type="button" className="btn btn--ghost btn--sm" onClick={addPhase}>+ Add phase</button>
              </div>
            </div>

            <div className="settings-panel__section">
              <div className="dashboard__section-title">3. Team and budget</div>
              <div className="auth-form__fields" style={{ marginTop: 18 }}>
                <div className="field">
                  <label className="field__label">Team & credentials</label>
                  <textarea className="input" rows={4} value={team} onChange={(event) => setTeam(event.target.value)} />
                </div>
                <div className="auth-form__row">
                  <div className="field">
                    <label className="field__label">Budget amount</label>
                    <input className="input" value={budgetAmount} onChange={(event) => setBudgetAmount(event.target.value)} />
                  </div>
                  <div className="field">
                    <label className="field__label">Currency</label>
                    <input className="input" value={budgetCurrency} onChange={(event) => setBudgetCurrency(event.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label className="field__label">Timeline</label>
                  <input className="input" value={timeline} onChange={(event) => setTimeline(event.target.value)} />
                </div>
              </div>
            </div>
          </section>

          <aside className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Tips for a strong proposal</div>
              <div className="org-side-list">
                <p>Be specific about outcomes and how your delivery structure meets public-sector needs.</p>
                <p>Address requirements directly and keep timelines realistic.</p>
                <p>Use your strongest evidence, credentials, and geographic fit signals.</p>
              </div>
            </div>
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Issue requirements</div>
              <div className="org-side-list">
                <p>✓ Clear delivery plan</p>
                <p>✓ Outcomes tied to issue scope</p>
                <p>○ Community engagement approach</p>
              </div>
              {issue ? <Link to={`/issues/${issueId}`} className="btn btn--ghost btn--sm">View full issue details</Link> : null}
            </div>
          </aside>
        </div>

        <section className="gov-action-bar">
          <button type="button" className="btn btn--ghost" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))}>Previous</button>
          <div className="gov-action-bar__right">
            <button type="button" className="btn btn--secondary" onClick={() => setStep((current) => Math.min(STEPS.length - 1, current + 1))}>Next</button>
            <button type="button" className="btn btn--ghost">Preview</button>
            <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? "Saving…" : editing ? "Update proposal" : "Submit proposal"}</button>
          </div>
        </section>
      </form>
    </ProtectedAppShell>
  );
}
