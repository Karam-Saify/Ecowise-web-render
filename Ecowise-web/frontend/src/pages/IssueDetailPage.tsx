import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import {
  acceptGovernmentIssueSolution,
  createContributorInterest,
  createIssueSolution,
  deleteIssueSolutions,
  getGovernmentIssueById,
  getGovernmentIssueSolutions,
  getGovernmentMyIssueSolutions,
  getIssueSolutionContributorInterests,
  getOrganizationIssueSolutionInterestsSummary,
  getOrganizationIssueSolutions,
  organizationCanManageIssueSolution,
  updateGovernmentIssue,
  updateIssueSolution,
  upvoteIssueSolution,
  withdrawGovernmentIssueAcceptance,
  withdrawIssueSolutionUpvote,
  type ContributorInterest,
  type GovernmentIssue,
  type ContributorInterestUpsertResult,
  type IssueSolution,
  type IssueSolutionInterestsSummary
} from "../api/issues";
import { countryCodeFromName, countryNameFromCode, getSortedCountryOptions } from "../lib/countryOptions";
import { getRoleFlags } from "../lib/roles";
import { isPreviewMode } from "../lib/session";
import { PreviewIssueDetailPage } from "./PreviewWorkspacePages";

const URGENCY_LABEL: Record<number, { text: string; color: string }> = {
  1: { text: "Low",      color: "urgency-low" },
  2: { text: "Medium",   color: "urgency-medium" },
  3: { text: "High",     color: "urgency-high" },
  4: { text: "Critical", color: "urgency-critical" }
};
const COUNTRY_OPTIONS = getSortedCountryOptions();
const CURRENCY_OPTIONS = [
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "CAD",
  "AUD",
  "CHF",
  "CNY",
  "INR",
  "AED"
] as const;
const TIMELINE_UNIT_OPTIONS = ["days", "weeks", "months", "years"] as const;

function numberFromRecordKeys(
  obj: Record<string, unknown>,
  keys: readonly string[]
): number | null {
  for (const k of keys) {
    const v = obj[k];
    if (v == null || v === "") continue;
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) return n;
  }
  return null;
}

/** Backend sends `viewer_has_upvoted`; accept camelCase / string / 0|1. */
function viewerHasUpvotedFromRecord(obj: Record<string, unknown>): boolean | null {
  const keys = ["viewer_has_upvoted", "viewerHasUpvoted", "has_upvoted", "user_has_upvoted"] as const;
  for (const k of keys) {
    const v = obj[k];
    if (v === true || v === "true" || v === 1 || v === "1") return true;
    if (v === false || v === "false" || v === 0 || v === "0") return false;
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

/** Backend may send per-viewer contributor-interest state on solutions list. */
function viewerHasInterestedFromRecord(obj: Record<string, unknown>): boolean | null {
  const keys = ["viewer_has_interested", "viewerHasInterested", "has_interested", "user_has_interested"] as const;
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

function parseTimelineValueUnit(raw: string): { value: string; unit: string } {
  const [rawValue = "", rawUnit = ""] = String(raw ?? "").split("-", 2);
  const value = rawValue.trim();
  const unit = rawUnit.trim().toLowerCase();
  const validUnit = TIMELINE_UNIT_OPTIONS.includes(unit as (typeof TIMELINE_UNIT_OPTIONS)[number]);
  return { value, unit: validUnit ? unit : "" };
}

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

/* ── Interest modal ── */
function InterestModal({ solutionId, onClose, initialNote, initialNotificationStatus, initialTotalInterests, onDone }: {
  solutionId: number;
  onClose: () => void;
  initialNote: string;
  initialNotificationStatus: number;
  initialTotalInterests: number | null;
  /** Called after successful upsert; includes server headcount when returned. */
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
      const trimmedNote = note.trim();
      const result = await createContributorInterest(solutionId, trimmedNote, notifyStatus);
      onDone(result, { note: trimmedNote, notificationStatus: notifyStatus });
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

/* ── Propose solution modal (Organization) ── */
function ProposeSolutionModal({ issueId, existing, onClose, onDone }: {
  issueId: number;
  existing: IssueSolution | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const parsedTimeline = parseTimelineValueUnit(String(existing?.proposed_timeline ?? ""));
  const [form, setForm] = useState({
    title: String(existing?.title ?? ""),
    summary: String(existing?.summary ?? ""),
    proposal_description: String(existing?.proposal_description ?? ""),
    implementation_approach: String(existing?.implementation_approach ?? ""),
    estimated_budget_amount: String(existing?.estimated_budget_amount ?? ""),
    estimated_budget_currency: String(existing?.estimated_budget_currency ?? ""),
    timeline_value: parsedTimeline.value,
    timeline_unit: parsedTimeline.unit
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function setF(k: keyof typeof form, v: string) {
    setForm((s) => ({ ...s, [k]: v }));
    setErr(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.proposal_description.trim()) {
      setErr("Title and proposal description are required.");
      return;
    }
    const amount = form.estimated_budget_amount.trim();
    const currency = form.estimated_budget_currency.trim();
    const hasAmount = amount.length > 0;
    const hasCurrency = currency.length > 0;
    if (hasAmount || hasCurrency) {
      if (!hasAmount || !hasCurrency) {
        setErr("Budget amount and currency must be provided together.");
        return;
      }
      if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
        setErr("Budget amount must be a positive number with up to 2 decimals.");
        return;
      }
      if (Number(amount) <= 0) {
        setErr("Budget amount must be greater than zero.");
        return;
      }
    }

    const timelineValue = form.timeline_value.trim();
    const timelineUnit = form.timeline_unit.trim();
    const hasTimelineValue = timelineValue.length > 0;
    const hasTimelineUnit = timelineUnit.length > 0;
    if (hasTimelineValue || hasTimelineUnit) {
      if (!hasTimelineValue || !hasTimelineUnit) {
        setErr("Timeline value and timeline unit must be provided together.");
        return;
      }
      if (!/^\d+$/.test(timelineValue) || Number(timelineValue) <= 0) {
        setErr("Timeline value must be a positive whole number.");
        return;
      }
    }
    const proposedTimeline = hasTimelineValue && hasTimelineUnit ? `${timelineValue}-${timelineUnit}` : undefined;

    setBusy(true);
    try {
      if (existing?.id) {
        await updateIssueSolution({
          id: Number(existing.id),
          title: form.title.trim(),
          summary: form.summary.trim() || undefined,
          proposal_description: form.proposal_description.trim(),
          implementation_approach: form.implementation_approach.trim() || undefined,
          estimated_budget_amount: amount || undefined,
          estimated_budget_currency: currency || undefined,
          proposed_timeline: proposedTimeline
        });
      } else {
        await createIssueSolution({
          issue_id: issueId,
          title: form.title.trim(),
          summary: form.summary.trim() || undefined,
          proposal_description: form.proposal_description.trim(),
          implementation_approach: form.implementation_approach.trim() || undefined,
          estimated_budget_amount: amount || undefined,
          estimated_budget_currency: currency || undefined,
          proposed_timeline: proposedTimeline
        });
      }
      onDone();
      onClose();
    } catch (e2) {
      setErr((e2 as Error).message);
      setBusy(false);
    }
  }

  const isEditing = Boolean(existing?.id);

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{isEditing ? "Edit proposal" : "Propose a solution"}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={(e) => void handleSubmit(e)} className="modal-form">
          {err && <div className="signup-error">{err}</div>}
          <label className="modal-field">
            <span className="modal-label">Title *</span>
            <input className="modal-input" value={form.title} onChange={(e) => setF("title", e.target.value)} required />
          </label>
          <label className="modal-field">
            <span className="modal-label">Summary</span>
            <input className="modal-input" value={form.summary} onChange={(e) => setF("summary", e.target.value)} />
          </label>
          <label className="modal-field">
            <span className="modal-label">Proposal description *</span>
            <textarea className="modal-input modal-textarea" rows={4} value={form.proposal_description} onChange={(e) => setF("proposal_description", e.target.value)} required />
          </label>
          <label className="modal-field">
            <span className="modal-label">Implementation approach</span>
            <textarea className="modal-input modal-textarea" rows={2} value={form.implementation_approach} onChange={(e) => setF("implementation_approach", e.target.value)} />
          </label>
          <div className="modal-row">
            <label className="modal-field">
              <span className="modal-label">Budget amount</span>
              <input
                className="modal-input"
                inputMode="decimal"
                value={form.estimated_budget_amount}
                onChange={(e) => setF("estimated_budget_amount", e.target.value)}
                placeholder="120000.00"
              />
            </label>
            <label className="modal-field">
              <span className="modal-label">Currency</span>
              <select
                className="modal-input modal-select"
                value={form.estimated_budget_currency}
                onChange={(e) => setF("estimated_budget_currency", e.target.value)}
              >
                <option value="">Select currency</option>
                {CURRENCY_OPTIONS.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="modal-row">
            <label className="modal-field">
              <span className="modal-label">Timeline value</span>
              <input
                className="modal-input"
                inputMode="numeric"
                value={form.timeline_value}
                onChange={(e) => setF("timeline_value", e.target.value)}
                placeholder="6"
              />
            </label>
            <label className="modal-field">
              <span className="modal-label">Timeline unit</span>
              <select
                className="modal-input modal-select"
                value={form.timeline_unit}
                onChange={(e) => setF("timeline_unit", e.target.value)}
              >
                <option value="">Select unit</option>
                {TIMELINE_UNIT_OPTIONS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="modal-btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="modal-btn-submit" disabled={busy}>
              {busy ? "Saving…" : isEditing ? "Save changes" : "Submit proposal 🏢"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Edit issue modal (Government) ── */
function EditIssueModal({ issue, onClose, onDone }: {
  issue: GovernmentIssue;
  onClose: () => void;
  onDone: () => void;
}) {
  const [form, setForm] = useState({
    title: String(issue.title ?? ""),
    summary: String(issue.summary ?? ""),
    description: String(issue.description ?? ""),
    countryCode: countryCodeFromName(String(issue.country ?? "")),
    countryRaw: String(issue.country ?? ""),
    city: String(issue.city ?? ""),
    target_geography: String(issue.target_geography ?? ""),
    urgency_level: String(issue.urgency_level ?? ""),
    expected_outcomes: String(issue.expected_outcomes ?? "")
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function setF(k: keyof typeof form, v: string) {
    setForm((s) => ({ ...s, [k]: v }));
    setErr(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      setErr("Title and description are required.");
      return;
    }
    setBusy(true);
    try {
      await updateGovernmentIssue({
        id: Number(issue.id),
        title: form.title.trim(),
        summary: form.summary.trim() || undefined,
        description: form.description.trim(),
        country: form.countryCode
          ? countryNameFromCode(form.countryCode)
          : form.countryRaw.trim() || undefined,
        city: form.city.trim() || undefined,
        target_geography: form.target_geography.trim() || undefined,
        urgency_level: form.urgency_level ? Number(form.urgency_level) : undefined,
        expected_outcomes: form.expected_outcomes.trim() || undefined
      });
      onDone();
      onClose();
    } catch (e2) {
      setErr((e2 as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Edit issue</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={(e) => void handleSubmit(e)} className="modal-form">
          {err && <div className="signup-error">{err}</div>}
          <label className="modal-field">
            <span className="modal-label">Title *</span>
            <input className="modal-input" value={form.title} onChange={(e) => setF("title", e.target.value)} required />
          </label>
          <label className="modal-field">
            <span className="modal-label">Summary</span>
            <input className="modal-input" value={form.summary} onChange={(e) => setF("summary", e.target.value)} />
          </label>
          <label className="modal-field">
            <span className="modal-label">Description *</span>
            <textarea className="modal-input modal-textarea" rows={4} value={form.description} onChange={(e) => setF("description", e.target.value)} required />
          </label>
          <div className="modal-row">
            <label className="modal-field">
              <span className="modal-label">Country</span>
              <select className="modal-input modal-select" value={form.countryCode} onChange={(e) => setF("countryCode", e.target.value)}>
                <option value="">Select country</option>
                {COUNTRY_OPTIONS.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="modal-field">
              <span className="modal-label">City</span>
              <input className="modal-input" value={form.city} onChange={(e) => setF("city", e.target.value)} />
            </label>
          </div>
          <label className="modal-field">
            <span className="modal-label">Target geography</span>
            <input className="modal-input" value={form.target_geography} onChange={(e) => setF("target_geography", e.target.value)} />
          </label>
          <div className="modal-row">
            <label className="modal-field">
              <span className="modal-label">Urgency level</span>
              <select className="modal-input modal-select" value={form.urgency_level} onChange={(e) => setF("urgency_level", e.target.value)}>
                <option value="">None</option>
                <option value="1">Low</option>
                <option value="2">Medium</option>
                <option value="3">High</option>
                <option value="4">Critical</option>
              </select>
            </label>
          </div>
          <label className="modal-field">
            <span className="modal-label">Expected outcomes</span>
            <textarea className="modal-input modal-textarea" rows={2} value={form.expected_outcomes} onChange={(e) => setF("expected_outcomes", e.target.value)} />
          </label>
          <div className="modal-actions">
            <button type="button" className="modal-btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="modal-btn-submit" disabled={busy}>
              {busy ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Contributor interests drawer ── */
function ContributorDrawer({ solutionId, onClose }: { solutionId: number; onClose: () => void }) {
  const [interests, setInterests] = useState<ContributorInterest[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    getIssueSolutionContributorInterests(solutionId)
      .then((data) => { setInterests(data); setLoading(false); })
      .catch((e: unknown) => { setErr((e as Error).message); setLoading(false); });
  }, [solutionId]);

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <h2 className="modal-title">Contributor interests</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div style={{ padding: "4px 0 8px" }}>
          {loading && <div className="loading-row">Loading…</div>}
          {err && <div className="error-box">{err}</div>}
          {!loading && !interests.length && <div className="loading-row" style={{ color: "var(--slate-400)" }}>No interests yet.</div>}
          {interests.map((ci) => (
            <div key={Number(ci.id)} className="ci-item">
              <div className="ci-note">{String(ci.note ?? "-")}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Interest summary drawer (org) ── */
function InterestSummaryDrawer({
  solutionId,
  onClose
}: {
  solutionId: number;
  onClose: () => void;
}) {
  const [summary, setSummary] = useState<IssueSolutionInterestsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    getOrganizationIssueSolutionInterestsSummary(solutionId)
      .then((data) => { setSummary(data); setLoading(false); })
      .catch((e: unknown) => { setErr((e as Error).message); setLoading(false); });
  }, [solutionId]);

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <h2 className="modal-title">Interest stats</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="wins-summary-body">
          {loading && <div className="loading-row">Loading…</div>}
          {err && <div className="error-box">{err}</div>}
          {summary && !loading && (
            <div className="wins-summary-stats">
              <div className="wins-stat-card">
                <span className="wins-stat-number">{summary.total_interests}</span>
                <span className="wins-stat-label">Total interests</span>
              </div>
              {Boolean(summary.latest_note) && (
                <div className="wins-latest-note">
                  <span className="wins-latest-note-label">Latest note</span>
                  <p className="wins-latest-note-text">{String(summary.latest_note)}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Solution card ── */
function SolutionCard({ solution, isGov, canManageProposalAsOrg, isInd, issueId, onAccept, onWithdraw, onDelete, onEdit, onInterestSaved }: {
  solution: IssueSolution;
  isGov: boolean;
  /** Edit / delete / contributor tools only for proposals submitted by this org. */
  canManageProposalAsOrg: boolean;
  isInd: boolean;
  issueId: number;
  onAccept: (sol: IssueSolution) => void;
  onWithdraw: () => void;
  onDelete: (id: number) => void;
  onEdit: (sol: IssueSolution) => void;
  /** Refresh issue/solutions after contributor interest upsert (individual). */
  onInterestSaved: () => void;
}) {
  const id = Number(solution.id ?? 0);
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
  const { push } = useToast();
  const [interestOpen, setInterestOpen] = useState(false);
  const [contributorOpen, setContributorOpen] = useState(false);
  const [interestSummaryOpen, setInterestSummaryOpen] = useState(false);
  const viewerFromApi = viewerHasUpvotedFromRecord(raw);
  const viewerInterestedFromApi = viewerHasInterestedFromRecord(raw);
  const viewerInterestNoteFromApi = stringFromRecordKeys(raw, [
    "viewer_interest_note",
    "viewerInterestNote"
  ]);
  const viewerInterestNotificationFromApi = numberFromRecordKeys(raw, [
    "viewer_interest_notification_status",
    "viewerInterestNotificationStatus"
  ]);
  const [upvoted, setUpvoted] = useState(() => viewerFromApi === true);
  const [interestsTotal, setInterestsTotal] = useState<number | null>(interestsCount);
  const [viewerHasInterested, setViewerHasInterested] = useState(() => viewerInterestedFromApi === true);
  const [viewerInterestNote, setViewerInterestNote] = useState(() => viewerInterestNoteFromApi ?? "");
  const [viewerInterestNotificationStatus, setViewerInterestNotificationStatus] = useState(() => viewerInterestNotificationFromApi ?? 1);
  const [upvoteCountBump, setUpvoteCountBump] = useState(0);
  const [upvoting, setUpvoting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const viewerFlagPrimitive = raw["viewer_has_upvoted"];
  useEffect(() => {
    const v = viewerHasUpvotedFromRecord(raw);
    if (v !== null) setUpvoted(v);
    setUpvoteCountBump(0);
    setInterestsTotal(interestsCount);
    const interested = viewerHasInterestedFromRecord(raw);
    setViewerHasInterested(interested === true);
    setViewerInterestNote(
      stringFromRecordKeys(raw, ["viewer_interest_note", "viewerInterestNote"]) ?? ""
    );
    setViewerInterestNotificationStatus(
      numberFromRecordKeys(raw, ["viewer_interest_notification_status", "viewerInterestNotificationStatus"]) ?? 1
    );
  }, [id, viewerFlagPrimitive, raw["upvote_count"], raw["total_interests"], raw["interests_count"], raw["viewer_has_interested"], raw["viewer_interest_note"], raw["viewer_interest_notification_status"]]);

  const displayedUpvotes = (upvotesCount ?? 0) + upvoteCountBump;

  async function handleUpvote() {
    setUpvoting(true);
    try {
      if (upvoted) {
        await withdrawIssueSolutionUpvote(id);
        setUpvoted(false);
        setUpvoteCountBump((b) => b - 1);
        push("ok", "Upvote withdrawn");
      } else {
        await upvoteIssueSolution(id);
        setUpvoted(true);
        setUpvoteCountBump((b) => b + 1);
        push("ok", "Upvote submitted! 👍");
      }
    } catch (e) {
      push("err", (e as Error).message);
    } finally {
      setUpvoting(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this solution?")) return;
    setDeleting(true);
    try {
      await deleteIssueSolutions([id]);
      onDelete(id);
    } catch (e) {
      push("err", (e as Error).message);
      setDeleting(false);
    }
  }

  return (
    <>
      <div className={`solution-card${isAccepted ? " solution-card--accepted" : ""}`}>
        {isAccepted && (
          <div className="solution-accepted-banner">✅ Accepted solution</div>
        )}
        <div className="solution-card-header">
          <div>
            <h3 className="solution-title">{String(solution.title ?? "Untitled")}</h3>
            {Boolean(solution.summary) && <p className="solution-summary">{String(solution.summary)}</p>}
          </div>
              <div className="solution-card-actions">
                <Link to={`/issues/${issueId}/proposals/${id}`} className="sol-action-btn" title="View full proposal">
                  View full proposal
                </Link>
                {canManageProposalAsOrg && (
                  <>
                <button className="sol-action-btn sol-edit" onClick={() => onEdit(solution)} title="Edit proposal">✏️</button>
                <button className="sol-action-btn sol-delete" onClick={() => void handleDelete()} disabled={deleting} title="Delete">{deleting ? "…" : "🗑"}</button>
                <button className="sol-action-btn sol-contributors" onClick={() => setContributorOpen(true)} title="View interests">👥</button>
                <button className="sol-action-btn" onClick={() => setInterestSummaryOpen(true)} title="Interest stats">📊</button>
              </>
            )}
                {isGov && (
                  isAccepted
                    ? <button className="sol-action-btn sol-withdraw" onClick={onWithdraw} title="Withdraw acceptance">Withdraw ✕</button>
                    : <button className="sol-action-btn sol-accept" onClick={() => onAccept(solution)} title="Accept this solution">Accept ✓</button>
                )}
          </div>
        </div>

        {solution.proposal_description && (
          <p className="solution-desc">{String(solution.proposal_description)}</p>
        )}
        {Boolean(solution.implementation_approach) && (
          <p className="solution-meta">🔧 <em>Approach:</em> {String(solution.implementation_approach)}</p>
        )}
        <div className="solution-tags">
          {Boolean(solution.proposed_timeline) && <span className="solution-tag">⏱ {String(solution.proposed_timeline)}</span>}
          {Boolean(solution.estimated_budget_amount) && (
            <span className="solution-tag">💰 {String(solution.estimated_budget_amount)} {String(solution.estimated_budget_currency ?? "")}</span>
          )}
        </div>

        <div className="solution-social-stats">
          <span className="solution-social-pill">👍 {Math.max(0, displayedUpvotes)} upvotes</span>
          {interestsTotal !== null && (
            <span className="solution-social-pill">👥 {interestsTotal} interested</span>
          )}
        </div>

        {isInd && (
          <div className="solution-ind-actions">
            <button
              className={`sol-upvote${upvoted ? " sol-upvote--active" : ""}`}
              onClick={() => void handleUpvote()}
              disabled={upvoting}
            >
              {upvoted ? "👍 Upvoted" : "👍 Upvote"}
            </button>
            <button className="sol-interest-btn" onClick={() => setInterestOpen(true)}>
              {viewerHasInterested ? "💚 Edit interest" : "💚 I'm interested"}
            </button>
          </div>
        )}
      </div>

      {isInd && interestOpen && (
        <InterestModal
          solutionId={id}
          initialNote={viewerHasInterested ? viewerInterestNote : ""}
          initialNotificationStatus={viewerHasInterested ? viewerInterestNotificationStatus : 1}
          initialTotalInterests={interestsTotal}
          onClose={() => setInterestOpen(false)}
          onDone={(result, payload) => {
            setViewerHasInterested(true);
            setViewerInterestNote(payload.note);
            setViewerInterestNotificationStatus(payload.notificationStatus);
            if (typeof result.total_interests === "number") {
              setInterestsTotal(result.total_interests);
            }
            onInterestSaved();
            const n = result.total_interests;
            const base = result.updated ? "Your interest was updated." : "Thanks — your interest was saved.";
            push("ok", n != null ? `${base} (${n} interested)` : base);
          }}
        />
      )}
      {contributorOpen && (
        <ContributorDrawer solutionId={id} onClose={() => setContributorOpen(false)} />
      )}
      {interestSummaryOpen && (
        <InterestSummaryDrawer solutionId={id} onClose={() => setInterestSummaryOpen(false)} />
      )}
    </>
  );
}

/* ── Main detail page ── */
export function IssueDetailPage() {
  if (isPreviewMode()) {
    return <PreviewIssueDetailPage />;
  }

  const { issueId: issueIdStr } = useParams<{ issueId: string }>();
  const [searchParams] = useSearchParams();
  const issueId = Number(issueIdStr ?? "0");
  const isMineContext = searchParams.get("view") === "mine";

  const { user } = useAuth();
  const roles = getRoleFlags(user.roles);
  const currentUserId = user.user_id ? Number(user.user_id) : null;
  const { toasts, push } = useToast();

  const [issue, setIssue] = useState<GovernmentIssue | null>(null);
  const [solutions, setSolutions] = useState<IssueSolution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [proposeOpen, setProposeOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState(false);
  const [editingSolution, setEditingSolution] = useState<IssueSolution | null>(null);
  /** Solution IDs returned by GET organization/issue_solutions — proposals this org may edit/delete. */
  const [myOrgSolutionIds, setMyOrgSolutionIds] = useState<Set<number>>(new Set());

  // True when the logged-in government user owns this issue
  const isOwner =
    roles.government &&
    issue?.government_user_id != null &&
    Number(issue.government_user_id) === currentUserId;

  async function loadAll() {
    if (!issueId) return;
    setLoading(true);
    setError(null);
    try {
      // Always fetch the issue via the public endpoint (returns same object regardless of ownership)
      const iss = await getGovernmentIssueById(issueId);
      setIssue(iss);

      // Use scoped solutions when coming from "My issues" context and user owns the issue
      const useScoped =
        isMineContext &&
        roles.government &&
        iss.government_user_id != null &&
        Number(iss.government_user_id) === currentUserId;

      const orgListPromise = roles.organization
        ? getOrganizationIssueSolutions()
        : Promise.resolve([] as IssueSolution[]);

      const [sols, orgList] = await Promise.all([
        useScoped
          ? getGovernmentMyIssueSolutions(issueId)
          : getGovernmentIssueSolutions(issueId),
        orgListPromise
      ]);
      setSolutions(sols);
      if (roles.organization) {
        const ids = new Set<number>();
        for (const s of orgList) {
          const id = Number(s.id ?? 0);
          if (id > 0) ids.add(id);
        }
        setMyOrgSolutionIds(ids);
      } else {
        setMyOrgSolutionIds(new Set());
      }
    } catch (e) {
      setError((e as Error).message);
      setMyOrgSolutionIds(new Set());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadAll(); }, [issueId, isMineContext, roles.organization, roles.government, currentUserId]);

  async function handleAccept(sol: IssueSolution) {
    try {
      await acceptGovernmentIssueSolution(issueId, Number(sol.id));
      const acceptedId = Number(sol.id ?? 0);
      setSolutions((prev) =>
        prev.map((s) =>
          Number(s.id ?? 0) === acceptedId
            ? { ...s, is_accepted: true }
            : { ...s, is_accepted: false }
        )
      );
      push("ok", "Solution accepted ✅");
    } catch (e) {
      push("err", (e as Error).message);
    }
  }

  async function handleWithdraw() {
    try {
      await withdrawGovernmentIssueAcceptance(issueId);
      setSolutions((prev) => prev.map((s) => ({ ...s, is_accepted: false })));
      push("ok", "Acceptance withdrawn.");
    } catch (e) {
      push("err", (e as Error).message);
    }
  }

  function handleSolutionDeleted(id: number) {
    setSolutions((prev) => prev.filter((s) => Number(s.id) !== id));
    push("ok", "Solution deleted.");
  }

  const urgency = issue ? (URGENCY_LABEL[Number(issue.urgency_level ?? 0)] ?? null) : null;
  const backUrl = isMineContext ? "/issues?view=mine" : "/issues";
  const acceptedCount = solutions.filter((sol) => {
    const raw = sol as Record<string, unknown>;
    return booleanFromRecordKeys(raw, ["is_accepted", "isAccepted", "accepted"]) === true;
  }).length;

  return (
    <ProtectedAppShell
      eyebrow="Issue workspace"
      title="Issue review"
      subtitle="Inspect one public-sector issue, review proposals, and move the next best action forward."
    >
      <div className="issue-detail-root">
        <div className="toast-container" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast--${t.kind}`}>{t.text}</div>
          ))}
        </div>

        <div className="issue-detail-nav">
          <Link to={backUrl} className="issues-back">
            ← {isMineContext ? "My issues" : "All issues"}
          </Link>
        </div>

        {loading && (
          <div className="issue-detail-skeleton">
            <div className="skeleton-line" style={{ width: "20%", height: 16 }} />
            <div className="skeleton-line" style={{ width: "60%", height: 28, marginTop: 10 }} />
            <div className="skeleton-line" style={{ width: "90%", height: 14, marginTop: 14 }} />
            <div className="skeleton-line" style={{ width: "80%", height: 14, marginTop: 6 }} />
          </div>
        )}
        {error && !loading && (
          <div className="error-box" style={{ margin: "24px 0" }}>
            {error === "Request failed with status 404" ? "Issue not found." : error}
          </div>
        )}

        {issue && !loading && (
          <>
            <section className="workspace-summary-band workspace-summary-band--detail">
              <article className="workspace-summary-card">
                <span className="workspace-summary-card__label">Issue status</span>
                <strong className="workspace-summary-card__value">{urgency ? urgency.text : "Open"}</strong>
                <p className="workspace-summary-card__text">
                  {isOwner ? "You currently own this issue and can edit or accept proposals." : "This issue is visible for review in the shared marketplace."}
                </p>
              </article>
              <article className="workspace-summary-card">
                <span className="workspace-summary-card__label">Proposal volume</span>
                <strong className="workspace-summary-card__value">{solutions.length}</strong>
                <p className="workspace-summary-card__text">Total proposals currently attached to this issue.</p>
              </article>
              <article className="workspace-summary-card">
                <span className="workspace-summary-card__label">Accepted now</span>
                <strong className="workspace-summary-card__value">{String(acceptedCount)}</strong>
                <p className="workspace-summary-card__text">Accepted solutions are highlighted so review status stays explicit.</p>
              </article>
            </section>

            <div className="issue-hero">
              <div className="issue-hero-meta">
                {urgency && <span className={`urgency-badge ${urgency.color}`}>{urgency.text}</span>}
                {(issue.country || issue.city) && (
                  <span className="issue-card-location">
                    📍 {[issue.city, issue.country].filter(Boolean).join(", ")}
                  </span>
                )}
                {Boolean(issue.target_geography) && (
                  <span className="issue-card-location">🌐 {String(issue.target_geography)}</span>
                )}
                {isOwner && (
                  <span className="issue-owner-badge">✦ Your issue</span>
                )}
              </div>
              <div className="issue-hero-titlerow">
                <h1 className="issue-hero-title">{String(issue.title ?? "Untitled")}</h1>
                {isOwner && (
                  <button
                    className="sol-action-btn sol-edit"
                    onClick={() => setEditingIssue(true)}
                    title="Edit issue"
                  >
                    ✏️ Edit
                  </button>
                )}
              </div>
              {Boolean(issue.summary) && <p className="issue-hero-summary">{String(issue.summary)}</p>}
              {Boolean(issue.description) && <p className="issue-hero-desc">{String(issue.description)}</p>}
              {Boolean(issue.expected_outcomes) && (
                <div className="issue-hero-outcomes">
                  <span className="issue-hero-outcomes-label">Expected outcomes</span>
                  <p>{String(issue.expected_outcomes)}</p>
                </div>
              )}
            </div>

            <div className="solutions-section">
              <div className="solutions-header">
                <h2 className="solutions-title">
                  Proposals
                  <span className="solutions-count">{solutions.length}</span>
                </h2>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {isOwner && solutions.length > 1 && (
                    <Link to={`/issues/${issueId}/compare?ids=${solutions.slice(0, 3).map((sol) => Number(sol.id)).join(",")}`} className="btn btn--secondary btn--sm">
                      Compare selected
                    </Link>
                  )}
                  {roles.organization && (
                    <button className="issues-create-btn" onClick={() => setProposeOpen(true)}>
                      + Propose a solution
                    </button>
                  )}
                </div>
              </div>

              {solutions.length === 0 && (
                <div className="issues-empty" style={{ marginTop: 24 }}>
                  <div className="issues-empty-icon">💡</div>
                  <p>
                    No proposals yet.{" "}
                    {roles.organization ? "Be the first to propose a solution!" : "Check back later."}
                  </p>
                </div>
              )}

              <div className="solutions-feed">
                {solutions.map((sol) => (
                  <SolutionCard
                    key={Number(sol.id ?? Math.random())}
                    solution={sol}
                    isGov={Boolean(isOwner)}
                    canManageProposalAsOrg={organizationCanManageIssueSolution(sol, myOrgSolutionIds, currentUserId)}
                    isInd={roles.individual}
                    issueId={issueId}
                    onAccept={handleAccept}
                    onWithdraw={() => void handleWithdraw()}
                    onDelete={handleSolutionDeleted}
                    onEdit={(s) => {
                      if (!organizationCanManageIssueSolution(s, myOrgSolutionIds, currentUserId)) {
                        push("err", "You can only edit proposals your organization submitted.");
                        return;
                      }
                      setEditingSolution(s);
                    }}
                    onInterestSaved={() => void loadAll()}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {proposeOpen && issue && (
          <ProposeSolutionModal
            issueId={issueId}
            existing={null}
            onClose={() => setProposeOpen(false)}
            onDone={() => { void loadAll(); push("ok", "Proposal submitted! 🎉"); }}
          />
        )}
        {editingSolution &&
          organizationCanManageIssueSolution(editingSolution, myOrgSolutionIds, currentUserId) && (
          <ProposeSolutionModal
            issueId={issueId}
            existing={editingSolution}
            onClose={() => setEditingSolution(null)}
            onDone={() => { void loadAll(); push("ok", "Proposal updated."); }}
          />
        )}
        {editingIssue && issue && (
          <EditIssueModal
            issue={issue}
            onClose={() => setEditingIssue(false)}
            onDone={() => { void loadAll(); push("ok", "Issue updated."); }}
          />
        )}
      </div>
    </ProtectedAppShell>
  );
}
