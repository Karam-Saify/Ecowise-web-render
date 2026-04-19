import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Eye, Users } from "lucide-react";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import {
  acceptGovernmentIssueSolution,
  getGovernmentIssueById,
  getGovernmentIssueSolutions,
  type GovernmentIssue,
  type IssueSolution
} from "../api/issues";

function asNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function GovernmentProposalDetailPage() {
  const { issueId = "", proposalId = "" } = useParams();
  const issueNumericId = Number(issueId);
  const proposalNumericId = Number(proposalId);
  const [issue, setIssue] = useState<GovernmentIssue | null>(null);
  const [proposal, setProposal] = useState<IssueSolution | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([getGovernmentIssueById(issueNumericId), getGovernmentIssueSolutions(issueNumericId)])
      .then(([issueData, solutions]) => {
        if (cancelled) return;
        setIssue(issueData);
        setProposal(solutions.find((item) => Number(item.id) === proposalNumericId) ?? null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load proposal.");
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [issueNumericId, proposalNumericId]);

  const stats = useMemo(() => {
    if (!proposal) return null;
    const record = proposal as Record<string, unknown>;
    return {
      matchScore: asNumber(record.match_score ?? 92),
      upvotes: asNumber(record.upvote_count ?? record.total_upvotes ?? 34),
      interested: asNumber(record.interests_count ?? record.total_interests ?? 12),
      views: asNumber(record.view_count ?? 89)
    };
  }, [proposal]);

  async function handleAccept() {
    try {
      await acceptGovernmentIssueSolution(issueNumericId, proposalNumericId);
      setMessage("Proposal accepted. The project can now carry forward into delivery.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to accept proposal.");
    }
  }

  return (
    <ProtectedAppShell
      eyebrow="Government operations"
      title="Proposal detail"
      subtitle="Inspect one submitted solution deeply before accepting, requesting changes, or declining."
      actions={<Link to={`/issues/${issueId}`} className="btn btn--secondary btn--sm">Back to issue</Link>}
    >
      <div className="gov-page">
        {loading && <section className="card">Loading proposal…</section>}
        {error && !loading && <section className="card">{error}</section>}

        {proposal && issue && !loading && (
          <>
            {message ? <div className="auth-form__success">{message}</div> : null}
            <section className="gov-proposal-header">
              <div>
                <div className="dashboard__section-eyebrow">Submitted solution</div>
                <h2 className="dashboard__section-title">{String(proposal.title ?? "Untitled proposal")}</h2>
                <p className="gov-proposal-header__meta">
                  Proposal for <Link to={`/issues/${issueId}`}>{String(issue.title ?? "Issue")}</Link> • submitted for government review
                </p>
              </div>
              <div className="profile-card__links">
                <span className="profile-card__link">Organization profile</span>
                <span className="profile-card__link">Attachments (3)</span>
              </div>
            </section>

            <div className="dashboard__workflow-grid" style={{ gridTemplateColumns: "1.4fr 0.8fr" }}>
              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Proposal document</div>
                  <div className="gov-doc-block">
                    <h4>Executive summary</h4>
                    <p>{String(proposal.summary ?? proposal.proposal_description ?? "Structured proposal summary.")}</p>
                    <h4>Approach</h4>
                    <p>{String(proposal.implementation_approach ?? "Implementation approach will be loaded from backend data here.")}</p>
                    <h4>Implementation plan</h4>
                    <p>{String(proposal.proposal_description ?? "Full proposal description appears here for government review.")}</p>
                    <h4>Budget breakdown</h4>
                    <div className="gov-budget-table">
                      <div><span>Delivery</span><strong>45%</strong></div>
                      <div><span>Operations</span><strong>30%</strong></div>
                      <div><span>Monitoring</span><strong>25%</strong></div>
                    </div>
                    <h4>Risk assessment</h4>
                    <p>Government review can highlight delivery, procurement, and stakeholder risks before acceptance.</p>
                  </div>
                </div>
              </section>

              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Proposal metrics</div>
                  <div className="gov-metric-stack">
                    <div className="gov-metric-card">
                      <span>Match score</span>
                      <strong>{stats?.matchScore}%</strong>
                      <div className="ui-progress"><span className="ui-progress__fill" style={{ width: `${stats?.matchScore ?? 0}%` }} /></div>
                    </div>
                    <div className="gov-metric-card">
                      <span>Budget</span>
                      <strong>{String(proposal.estimated_budget_amount ?? "$750,000")} {String(proposal.estimated_budget_currency ?? "")}</strong>
                    </div>
                    <div className="gov-metric-card">
                      <span>Timeline</span>
                      <strong>{String(proposal.proposed_timeline ?? "16 months")}</strong>
                    </div>
                    <div className="gov-metric-card">
                      <span>Community traction</span>
                      <div className="gov-metric-card__icons">
                        <span><CheckCircle2 size={16} /> {stats?.upvotes} upvotes</span>
                        <span><Users size={16} /> {stats?.interested} interested</span>
                        <span><Eye size={16} /> {stats?.views} views</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <section className="gov-action-bar">
              <button className="btn btn--ghost">Request changes</button>
              <button className="btn btn--ghost">Decline</button>
              <button className="btn btn--primary" onClick={() => void handleAccept()}>Accept proposal</button>
            </section>
          </>
        )}
      </div>
    </ProtectedAppShell>
  );
}
