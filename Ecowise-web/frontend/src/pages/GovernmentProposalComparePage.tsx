import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import {
  acceptGovernmentIssueSolution,
  getGovernmentIssueById,
  getGovernmentIssueSolutions,
  type GovernmentIssue,
  type IssueSolution
} from "../api/issues";

function getStat(solution: IssueSolution, keys: string[], fallback = "—"): string {
  const record = solution as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (value != null && String(value).trim() !== "") return String(value);
  }
  return fallback;
}

export function GovernmentProposalComparePage() {
  const { issueId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const [issue, setIssue] = useState<GovernmentIssue | null>(null);
  const [solutions, setSolutions] = useState<IssueSolution[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const numericIssueId = Number(issueId);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getGovernmentIssueById(numericIssueId), getGovernmentIssueSolutions(numericIssueId)])
      .then(([issueData, solutionData]) => {
        if (cancelled) return;
        setIssue(issueData);
        setSolutions(solutionData);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [numericIssueId]);

  const compared = useMemo(() => {
    const ids = (searchParams.get("ids") ?? "")
      .split(",")
      .map((value) => Number(value.trim()))
      .filter((value) => Number.isFinite(value));
    const selected = ids.length > 0
      ? solutions.filter((solution) => ids.includes(Number(solution.id)))
      : solutions.slice(0, 3);
    return selected.slice(0, 3);
  }, [searchParams, solutions]);

  async function handleAccept(solutionId: number) {
    try {
      await acceptGovernmentIssueSolution(numericIssueId, solutionId);
      setMessage("Proposal accepted from compare view.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to accept proposal.");
    }
  }

  return (
    <ProtectedAppShell
      eyebrow="Government operations"
      title="Compare proposals"
      subtitle="Review selected solutions side by side before choosing the strongest response."
      actions={<Link to={`/issues/${issueId}`} className="btn btn--secondary btn--sm">Back to issue</Link>}
    >
      <div className="gov-page">
        {message ? <div className="auth-form__success">{message}</div> : null}
        {loading ? <section className="card">Loading comparison…</section> : null}

        {!loading && issue && compared.length > 0 ? (
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-eyebrow">Issue</div>
              <div className="dashboard__section-title">{String(issue.title ?? "Government issue")}</div>
            </div>
            <div className="settings-panel__section">
              <div className="gov-compare-table">
                <div className="gov-compare-table__label" />
                {compared.map((solution) => (
                  <div key={Number(solution.id)} className="gov-compare-table__cell gov-compare-table__cell--head">
                    <strong>{String(solution.title ?? "Untitled proposal")}</strong>
                    <span>{getStat(solution, ["organization_name", "submitted_by_name"], "Organization")}</span>
                  </div>
                ))}

                {[
                  ["Budget", ["estimated_budget_amount", "budget"]],
                  ["Timeline", ["proposed_timeline", "timeline"]],
                  ["Match score", ["match_score"]],
                  ["Upvotes", ["upvote_count", "total_upvotes"]],
                  ["Interested", ["interests_count", "total_interests"]]
                ].map(([label, keys]) => (
                  <>
                    <div key={`${label}-label`} className="gov-compare-table__label">{label}</div>
                    {compared.map((solution) => (
                      <div key={`${label}-${Number(solution.id)}`} className="gov-compare-table__cell">
                        {getStat(solution, keys as string[])}
                      </div>
                    ))}
                  </>
                ))}

                <div className="gov-compare-table__label">Actions</div>
                {compared.map((solution) => (
                  <div key={`actions-${Number(solution.id)}`} className="gov-compare-table__cell">
                    <div className="gov-compare-table__actions">
                      <Link to={`/issues/${issueId}/proposals/${solution.id}`} className="btn btn--ghost btn--sm">View</Link>
                      <button className="btn btn--primary btn--sm" onClick={() => void handleAccept(Number(solution.id))}>Accept</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </ProtectedAppShell>
  );
}
