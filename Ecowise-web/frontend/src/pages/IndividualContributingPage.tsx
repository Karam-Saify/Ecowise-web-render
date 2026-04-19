import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import {
  getIndividualInterestedSolutions,
  withdrawContributorInterest,
  type IssueSolution
} from "../api/issues";
import { isPreviewMode } from "../lib/session";
import { PreviewContributingPage } from "./PreviewWorkspacePages";

/* ── Toast ── */
type Toast = { id: number; kind: "ok" | "err"; text: string };
function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: "ok" | "err", text: string) => {
    const id = Date.now();
    setToasts((p) => [...p, { id, kind, text }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000);
  }, []);
  return { toasts, push };
}

/* ── Contributing card ── */
function ContributingCard({
  solution,
  onWithdrawn
}: {
  solution: IssueSolution;
  onWithdrawn: (id: number) => void;
}) {
  const id = Number(solution.id ?? 0);
  const issueId = solution.issue_id ? Number(solution.issue_id) : null;
  const [withdrawing, setWithdrawing] = useState(false);
  const { push } = useToast();

  async function handleWithdraw() {
    if (!confirm("Withdraw your interest in this proposal?")) return;
    setWithdrawing(true);
    try {
      await withdrawContributorInterest(id);
      onWithdrawn(id);
      push("ok", "Interest withdrawn.");
    } catch (e) {
      const msg = (e as Error).message;
      // 404 means already withdrawn — treat as success
      if (msg.includes("404") || msg.toLowerCase().includes("not found")) {
        onWithdrawn(id);
        push("ok", "Interest was already withdrawn.");
      } else {
        push("err", msg);
        setWithdrawing(false);
      }
    }
  }

  return (
    <div className="solution-card">
      <div className="solution-card-header">
        <div>
          <h3 className="solution-title">{String(solution.title ?? "Untitled")}</h3>
          {Boolean(solution.summary) && (
            <p className="solution-summary">{String(solution.summary)}</p>
          )}
        </div>
        <div className="solution-card-actions">
          {issueId && (
            <Link
              to={`/issues/${issueId}`}
              className="sol-action-btn sol-accept"
              style={{ textDecoration: "none" }}
            >
              View issue →
            </Link>
          )}
          <button
            className="sol-action-btn sol-withdraw"
            onClick={() => void handleWithdraw()}
            disabled={withdrawing}
            title="Withdraw interest"
          >
            {withdrawing ? "…" : "Withdraw"}
          </button>
        </div>
      </div>

      {Boolean(solution.proposal_description) && (
        <p className="solution-desc">
          {String(solution.proposal_description).length > 200
            ? String(solution.proposal_description).slice(0, 197) + "…"
            : String(solution.proposal_description)}
        </p>
      )}
      <div className="solution-tags">
        {Boolean(solution.proposed_timeline) && (
          <span className="solution-tag">⏱ {String(solution.proposed_timeline)}</span>
        )}
        {Boolean(solution.estimated_budget_amount) && (
          <span className="solution-tag">
            💰 {String(solution.estimated_budget_amount)} {String(solution.estimated_budget_currency ?? "")}
          </span>
        )}
      </div>
      <div className="solution-ind-actions" style={{ paddingTop: 10, borderTop: "1px solid var(--slate-100)", marginTop: 8 }}>
        <span className="contributing-badge">💚 Interested</span>
      </div>
    </div>
  );
}

/* ── Main page ── */
export function IndividualContributingPage() {
  if (isPreviewMode()) {
    return <PreviewContributingPage />;
  }

  const [solutions, setSolutions] = useState<IssueSolution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"All" | "Active" | "Matched" | "Completed" | "Withdrawn">("All");
  const { toasts, push } = useToast();

  useEffect(() => {
    setLoading(true);
    getIndividualInterestedSolutions()
      .then((data) => { setSolutions(data); setLoading(false); })
      .catch((e: unknown) => { setError((e as Error).message); setLoading(false); });
  }, []);

  function handleWithdrawn(id: number) {
    setSolutions((prev) => prev.filter((s) => Number(s.id) !== id));
    push("ok", "Interest withdrawn.");
  }

  return (
    <ProtectedAppShell
      eyebrow="Individual"
      title="My contributions"
      subtitle="Track where you expressed interest, where you were matched, and where your support is still active."
    >
      <div className="issues-root">
        <div className="toast-container" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast--${t.kind}`}>{t.text}</div>
          ))}
        </div>

        <div className="notif-filter-row">
          {(["All", "Active", "Matched", "Completed", "Withdrawn"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              className={`btn ${activeTab === tab ? "btn--primary" : "btn--ghost"} btn--sm`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {!loading && !error && solutions.length > 0 && (
          <section className="card individual-callout">
            <strong>Active expressions of interest</strong>
            <p>These are the proposals where you already raised your hand to contribute.</p>
          </section>
        )}

        {loading && (
          <div className="issues-loading">
            {[1, 2, 3].map((n) => (
              <div key={n} className="issue-card issue-card--skeleton">
                <div className="skeleton-line" style={{ width: "25%", height: 14, marginBottom: 10 }} />
                <div className="skeleton-line" style={{ width: "65%", height: 20, marginBottom: 8 }} />
                <div className="skeleton-line" style={{ width: "95%", height: 13 }} />
              </div>
            ))}
          </div>
        )}
        {error && <div className="error-box issues-error">{error}</div>}
        {!loading && !error && solutions.length === 0 && (
          <div className="issues-empty">
            <div className="issues-empty-icon">💚</div>
            <p>You haven't expressed interest in any proposals yet.</p>
            <Link to="/issues" className="issues-create-btn" style={{ display: "inline-block", textDecoration: "none" }}>
              Browse issues
            </Link>
          </div>
        )}

        {!loading && (
          <div className="issues-feed">
            {solutions.map((sol) => (
              <ContributingCard
                key={Number(sol.id ?? Math.random())}
                solution={sol}
                onWithdrawn={handleWithdrawn}
              />
            ))}
          </div>
        )}

        {!loading && !error && solutions.length > 0 && (
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Contribution history</div>
              <div className="org-side-list">
                <p>• Expressed interest in Renewable Energy Grid</p>
                <p>• Staying available for a potential project match</p>
                <p>• Contribution state stays visible even before full assignment exists</p>
              </div>
            </div>
          </section>
        )}
      </div>
    </ProtectedAppShell>
  );
}
