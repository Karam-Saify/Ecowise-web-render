import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import {
  createContributorInterest,
  getIndividualUpvotedSolutions,
  type ContributorInterestUpsertResult,
  type IssueSolution
} from "../api/issues";
import { isPreviewMode } from "../lib/session";
import { PreviewUpvotesPage } from "./PreviewWorkspacePages";

function numberFromRecordKeys(obj: Record<string, unknown>, keys: readonly string[]): number | null {
  for (const k of keys) {
    const v = obj[k];
    if (v == null || v === "") continue;
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) return n;
  }
  return null;
}

function booleanFromRecordKeys(obj: Record<string, unknown>, keys: readonly string[]): boolean | null {
  for (const k of keys) {
    const v = obj[k];
    if (v === true || v === "true" || v === 1 || v === "1") return true;
    if (v === false || v === "false" || v === 0 || v === "0") return false;
  }
  return null;
}

function stringFromRecordKeys(obj: Record<string, unknown>, keys: readonly string[]): string | null {
  for (const k of keys) {
    const v = obj[k];
    if (v == null) continue;
    const s = String(v);
    if (s.trim() !== "") return s;
  }
  return null;
}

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

function InterestModal({
  solutionId,
  initialNote,
  initialNotificationStatus,
  initialTotalInterests,
  onClose,
  onDone
}: {
  solutionId: number;
  initialNote: string;
  initialNotificationStatus: number;
  initialTotalInterests: number | null;
  onClose: () => void;
  onDone: (result: ContributorInterestUpsertResult, payload: { note: string; notificationStatus: number }) => void;
}) {
  const [note, setNote] = useState(initialNote);
  const [notifyStatus, setNotifyStatus] = useState(initialNotificationStatus);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!note.trim()) { setErr("Please add a note."); return; }
    setBusy(true);
    try {
      const trimmed = note.trim();
      const result = await createContributorInterest(solutionId, trimmed, notifyStatus);
      onDone(result, { note: trimmed, notificationStatus: notifyStatus });
      onClose();
    } catch (e2) {
      setErr((e2 as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h2 className="modal-title">Express interest</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {initialTotalInterests !== null && (
          <p className="interest-modal-headcount">
            <strong>{initialTotalInterests}</strong> interested contributor{initialTotalInterests !== 1 ? "s" : ""} on this proposal
          </p>
        )}
        <form onSubmit={(e) => void handleSubmit(e)} className="modal-form">
          {err && <div className="signup-error">{err}</div>}
          <label className="modal-field">
            <span className="modal-label">Your note *</span>
            <textarea
              className="modal-input modal-textarea"
              rows={4}
              value={note}
              onChange={(e) => { setNote(e.target.value); setErr(null); }}
              placeholder="Tell the organization how you can contribute…"
              required
            />
          </label>
          <label className="modal-field">
            <span className="modal-label">Notifications</span>
            <select
              className="modal-input modal-select"
              value={String(notifyStatus)}
              onChange={(e) => setNotifyStatus(Number(e.target.value))}
            >
              <option value="1">Notify me about updates</option>
              <option value="0">No notifications</option>
            </select>
          </label>
          <div className="modal-actions">
            <button type="button" className="modal-btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="modal-btn-submit" disabled={busy}>
              {busy ? "Saving…" : "Save interest 💚"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UpvoteCard({ solution, onToast }: { solution: IssueSolution; onToast: (kind: "ok" | "err", text: string) => void }) {
  const issueId = solution.issue_id ? Number(solution.issue_id) : null;
  const raw = solution as Record<string, unknown>;
  const isAccepted = booleanFromRecordKeys(raw, ["is_accepted", "isAccepted", "accepted"]) === true;
  const upvotesCount = numberFromRecordKeys(raw, [
    "upvote_count",
    "upvotes_count",
    "total_upvotes",
    "upvotes",
    "vote_count"
  ]);
  const interestsCount = numberFromRecordKeys(raw, [
    "interests_count",
    "total_interests",
    "interested_contributors_count",
    "contributors_interested_count",
    "interest_count"
  ]);
  const viewerHasUpvoted = booleanFromRecordKeys(raw, ["viewer_has_upvoted", "viewerHasUpvoted"]) === true;
  const viewerHasInterestedFromApi = booleanFromRecordKeys(raw, ["viewer_has_interested", "viewerHasInterested"]) === true;
  const viewerInterestNoteFromApi = stringFromRecordKeys(raw, ["viewer_interest_note", "viewerInterestNote"]) ?? "";
  const viewerInterestNotifyFromApi = numberFromRecordKeys(raw, ["viewer_interest_notification_status", "viewerInterestNotificationStatus"]) ?? 1;
  const [interestOpen, setInterestOpen] = useState(false);
  const [viewerHasInterested, setViewerHasInterested] = useState(viewerHasInterestedFromApi);
  const [viewerInterestNote, setViewerInterestNote] = useState(viewerInterestNoteFromApi);
  const [viewerInterestNotify, setViewerInterestNotify] = useState(viewerInterestNotifyFromApi);
  const [interestsTotal, setInterestsTotal] = useState<number>(interestsCount ?? 0);
  return (
    <>
      <div className={`solution-card${isAccepted ? " solution-card--accepted" : ""}`}>
        {isAccepted && <div className="solution-accepted-banner">✅ Accepted solution</div>}
        <div className="solution-card-header">
          <div>
            <h3 className="solution-title">{String(solution.title ?? "Untitled")}</h3>
            {Boolean(solution.summary) && (
              <p className="solution-summary">{String(solution.summary)}</p>
            )}
          </div>
          {issueId && (
            <Link to={`/issues/${issueId}`} className="sol-action-btn sol-accept" style={{ textDecoration: "none" }}>
              View issue →
            </Link>
          )}
        </div>
        {Boolean(solution.proposal_description) && (
          <p className="solution-desc">{String(solution.proposal_description)}</p>
        )}
        {Boolean(solution.implementation_approach) && (
          <p className="solution-meta">🔧 <em>Approach:</em> {String(solution.implementation_approach)}</p>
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
        <div className="solution-social-stats">
          <span className="solution-social-pill">👍 {upvotesCount ?? 0} upvotes</span>
          <span className="solution-social-pill">👥 {interestsTotal} interested</span>
        </div>
        <div className="solution-ind-actions" style={{ paddingTop: 10, borderTop: "1px solid var(--slate-100)", marginTop: 8 }}>
          <span className={`sol-upvote${viewerHasUpvoted ? " sol-upvote--active" : ""}`} style={{ cursor: "default" }}>
            {viewerHasUpvoted ? "👍 Upvoted" : "👍 Not upvoted"}
          </span>
          <button className="sol-interest-btn" onClick={() => setInterestOpen(true)}>
            {viewerHasInterested ? "💚 Edit interest" : "💚 I'm interested"}
          </button>
        </div>
      </div>
      {interestOpen && (
        <InterestModal
          solutionId={Number(solution.id ?? 0)}
          initialNote={viewerHasInterested ? viewerInterestNote : ""}
          initialNotificationStatus={viewerHasInterested ? viewerInterestNotify : 1}
          initialTotalInterests={interestsTotal}
          onClose={() => setInterestOpen(false)}
          onDone={(result, payload) => {
            setViewerHasInterested(true);
            setViewerInterestNote(payload.note);
            setViewerInterestNotify(payload.notificationStatus);
            if (typeof result.total_interests === "number") setInterestsTotal(result.total_interests);
            const base = result.updated ? "Your interest was updated." : "Thanks — your interest was saved.";
            onToast("ok", base);
          }}
        />
      )}
    </>
  );
}

export function IndividualUpvotesPage() {
  if (isPreviewMode()) {
    return <PreviewUpvotesPage />;
  }

  const [solutions, setSolutions] = useState<IssueSolution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"All" | "Issues" | "Proposals" | "This Week" | "This Month">("All");
  const { toasts, push } = useToast();

  useEffect(() => {
    setLoading(true);
    getIndividualUpvotedSolutions()
      .then((data) => { setSolutions(data); setLoading(false); })
      .catch((e: unknown) => { setError((e as Error).message); setLoading(false); });
  }, []);

  return (
    <ProtectedAppShell
      eyebrow="Individual"
      title="My upvotes"
      subtitle="Keep track of the proposals you have already endorsed and continue supporting the strongest ideas."
    >
      <div className="issues-root">
        <div className="toast-container" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast--${t.kind}`}>{t.text}</div>
          ))}
        </div>

        <div className="notif-filter-row">
          {(["All", "Issues", "Proposals", "This Week", "This Month"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              className={`btn ${activeTab === tab ? "btn--primary" : "btn--ghost"} btn--sm`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
          <button className="btn btn--ghost btn--sm">Sort: Recent</button>
        </div>

        {!loading && !error && solutions.length > 0 && (
          <section className="stat-band">
            <article className="stat-card">
              <span className="stat-card__label">Total upvotes given</span>
              <strong className="stat-card__value">48</strong>
              <p className="stat-card__text">Support signals you have already given across the ecosystem.</p>
            </article>
            <article className="stat-card">
              <span className="stat-card__label">Accepted later</span>
              <strong className="stat-card__value">12</strong>
              <p className="stat-card__text">Proposals you upvoted that later moved into accepted status.</p>
            </article>
            <article className="stat-card">
              <span className="stat-card__label">Projects amplified</span>
              <strong className="stat-card__value">3</strong>
              <p className="stat-card__text">Illustrative count of work that gained meaningful traction.</p>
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
        {!loading && !error && solutions.length === 0 && (
          <div className="issues-empty">
            <div className="issues-empty-icon">👍</div>
            <p>You haven't upvoted any proposals yet.</p>
            <Link to="/issues" className="issues-create-btn" style={{ display: "inline-block", textDecoration: "none" }}>
              Browse issues
            </Link>
          </div>
        )}

        {!loading && (
          <div className="issues-feed">
            {solutions.map((sol) => (
              <UpvoteCard key={Number(sol.id ?? Math.random())} solution={sol} onToast={push} />
            ))}
          </div>
        )}

        {!loading && !error && solutions.length > 0 && (
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Your impact</div>
              <div className="org-side-list">
                <p>• 48 total upvotes given</p>
                <p>• 12 proposals you upvoted were accepted</p>
                <p>• Your upvotes helped amplify 3 projects to completion</p>
              </div>
            </div>
          </section>
        )}
      </div>
    </ProtectedAppShell>
  );
}
