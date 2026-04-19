import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import {
  getOrganizationAcceptedSolutions,
  getOrganizationIssueSolutionInterestsSummary,
  type IssueSolution,
  type IssueSolutionInterestsSummary
} from "../api/issues";
import { isPreviewMode } from "../lib/session";
import { PreviewOrgWinsPage } from "./PreviewWorkspacePages";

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

/* ── Interest summary drawer ── */
function InterestSummaryDrawer({
  solution,
  onClose
}: {
  solution: IssueSolution;
  onClose: () => void;
}) {
  const [summary, setSummary] = useState<IssueSolutionInterestsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    getOrganizationIssueSolutionInterestsSummary(Number(solution.id))
      .then((data) => { setSummary(data); setLoading(false); })
      .catch((e: unknown) => { setErr((e as Error).message); setLoading(false); });
  }, [solution.id]);

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <h2 className="modal-title">Interest stats</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="wins-summary-body">
          <p className="wins-summary-solution-name">{String(solution.title ?? "Untitled proposal")}</p>
          {loading && <div className="loading-row">Loading…</div>}
          {err && <div className="error-box">{err}</div>}
          {summary && !loading && (
            <div className="wins-summary-stats">
              <div className="wins-stat-card">
                <span className="wins-stat-number">{summary.total_interests}</span>
                <span className="wins-stat-label">Total interests</span>
              </div>
              {summary.latest_note && (
                <div className="wins-latest-note">
                  <span className="wins-latest-note-label">Latest note</span>
                  <p className="wins-latest-note-text">{summary.latest_note}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Win card ── */
function WinCard({
  solution,
  onViewStats
}: {
  solution: IssueSolution;
  onViewStats: (sol: IssueSolution) => void;
}) {
  const issueId = solution.issue_id ? Number(solution.issue_id) : null;

  return (
    <div className="win-card">
      <div className="win-card-header">
        <span className="win-badge">✅ Accepted</span>
        {issueId && (
          <Link to={`/issues/${issueId}`} className="win-card-issue-link">
            View issue →
          </Link>
        )}
      </div>
      <h2 className="win-card-title">{String(solution.title ?? "Untitled proposal")}</h2>
      {Boolean(solution.summary) && (
        <p className="win-card-summary">{String(solution.summary)}</p>
      )}
      {Boolean(solution.proposal_description) && (
        <p className="win-card-desc">
          {String(solution.proposal_description).length > 180
            ? String(solution.proposal_description).slice(0, 177) + "…"
            : String(solution.proposal_description)}
        </p>
      )}
      <div className="win-card-tags">
        {Boolean(solution.proposed_timeline) && (
          <span className="solution-tag">⏱ {String(solution.proposed_timeline)}</span>
        )}
        {Boolean(solution.estimated_budget_amount) && (
          <span className="solution-tag">
            💰 {String(solution.estimated_budget_amount)} {String(solution.estimated_budget_currency ?? "")}
          </span>
        )}
      </div>
      <div className="win-card-footer">
        <button className="win-stats-btn" onClick={() => onViewStats(solution)}>
          👥 View interest stats
        </button>
      </div>
    </div>
  );
}

/* ── Main page ── */
export function OrgWinsPage() {
  if (isPreviewMode()) {
    return <PreviewOrgWinsPage />;
  }

  const [wins, setWins] = useState<IssueSolution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statsFor, setStatsFor] = useState<IssueSolution | null>(null);
  const { toasts } = useToast();

  useEffect(() => {
    setLoading(true);
    getOrganizationAcceptedSolutions()
      .then((data) => { setWins(data); setLoading(false); })
      .catch((e: unknown) => { setError((e as Error).message); setLoading(false); });
  }, []);

  return (
    <ProtectedAppShell
      eyebrow="Organization"
      title="Accepted proposals"
      subtitle="Track the solutions your organization has already won and review contributor interest around them."
    >
      <div className="issues-root">
        <div className="toast-container" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast--${t.kind}`}>{t.text}</div>
          ))}
        </div>

        {!loading && !error && wins.length > 0 && (
          <section className="stat-band">
            <article className="stat-card">
              <span className="stat-card__label">Accepted projects</span>
              <strong className="stat-card__value">{wins.length}</strong>
              <p className="stat-card__text">Accepted proposals currently visible in the organization workspace.</p>
            </article>
            <article className="stat-card">
              <span className="stat-card__label">Total value</span>
              <strong className="stat-card__value">$12M</strong>
              <p className="stat-card__text">Illustrative total project value until backend reporting is connected.</p>
            </article>
            <article className="stat-card">
              <span className="stat-card__label">Contributors engaged</span>
              <strong className="stat-card__value">156</strong>
              <p className="stat-card__text">People who already expressed interest across your accepted work.</p>
            </article>
            <article className="stat-card">
              <span className="stat-card__label">Average match</span>
              <strong className="stat-card__value">84%</strong>
              <p className="stat-card__text">Average fit signal across accepted proposals in this preview layer.</p>
            </article>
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
        {!loading && !error && wins.length === 0 && (
          <div className="issues-empty">
            <div className="issues-empty-icon">🏆</div>
            <p>No accepted proposals yet. Keep proposing solutions — your first win is coming!</p>
            <Link to="/issues" className="issues-create-btn" style={{ display: "inline-block", textDecoration: "none" }}>
              Browse issues
            </Link>
          </div>
        )}

        {!loading && (
          <>
            <div className="issues-feed">
              {wins.map((sol) => (
                <WinCard
                  key={Number(sol.id ?? Math.random())}
                  solution={sol}
                  onViewStats={(s) => setStatsFor(s)}
                />
              ))}
            </div>

            {wins.length > 0 && (
              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Contributor interest summary</div>
                  <div className="org-contributor-grid">
                    {["Lina Haddad", "Karim Nassar", "Maya Rahal"].map((name) => (
                      <article key={name} className="org-contributor-card">
                        <div className="profile-card__avatar" style={{ width: 48, height: 48, marginBottom: 0, fontSize: 16 }}>
                          {name.charAt(0)}
                        </div>
                        <div>
                          <div className="org-contributor-card__name">{name}</div>
                          <div className="org-contributor-card__meta">Interested contributor • Climate / data / delivery</div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {statsFor && (
          <InterestSummaryDrawer
            solution={statsFor}
            onClose={() => setStatsFor(null)}
          />
        )}
      </div>
    </ProtectedAppShell>
  );
}
