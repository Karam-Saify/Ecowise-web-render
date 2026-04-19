import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import {
  createGovernmentIssue,
  deleteGovernmentIssues,
  filterGovernmentIssues,
  getGovernmentIssues,
  getGovernmentMyIssues,
  type GovernmentIssue,
  type GovernmentIssueFilterBody
} from "../api/issues";
import { countryNameFromCode, getSortedCountryOptions } from "../lib/countryOptions";
import { getRoleFlags } from "../lib/roles";
import { isPreviewMode } from "../lib/session";
import { PreviewIssuesPage } from "./PreviewWorkspacePages";

const URGENCY_LABEL: Record<number, { text: string; cls: string }> = {
  1: { text: "Low",      cls: "urgency-low" },
  2: { text: "Medium",   cls: "urgency-medium" },
  3: { text: "High",     cls: "urgency-high" },
  4: { text: "Critical", cls: "urgency-critical" }
};
const COUNTRY_OPTIONS = getSortedCountryOptions();

/* ─── Issue card ──────────────────────────────────────────────────────────── */
function IssueCard({
  issue, currentUserId, isGov, isMineContext, onDeleted
}: {
  issue: GovernmentIssue;
  currentUserId: number | null;
  isGov: boolean;
  isMineContext: boolean;
  onDeleted: (id: number) => void;
}) {
  const id = Number(issue.id ?? 0);
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const urgency = URGENCY_LABEL[Number(issue.urgency_level ?? 0)] ?? null;
  const isOwner = isGov && issue.government_user_id != null && Number(issue.government_user_id) === Number(currentUserId);

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Delete this issue?")) return;
    setDeleting(true);
    try {
      await deleteGovernmentIssues([id]);
      onDeleted(id);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <article
      className="issue-card"
      onClick={() => navigate(`/issues/${id}${isMineContext ? "?view=mine" : ""}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter") navigate(`/issues/${id}${isMineContext ? "?view=mine" : ""}`); }}
      aria-label={`View issue: ${String(issue.title ?? "Untitled")}`}
    >
      <div className="issue-card__header">
        <div className="issue-card__meta">
          {urgency && <span className={`urgency-badge ${urgency.cls}`}>{urgency.text}</span>}
          {(issue.country || issue.city) && (
            <span className="issue-card__location">
              📍 {[issue.city, issue.country].filter(Boolean).join(", ")}
            </span>
          )}
        </div>
        {isOwner && (
          <button className="issue-card__delete" onClick={handleDelete} disabled={deleting} aria-label="Delete issue">
            {deleting ? "…" : "🗑"}
          </button>
        )}
      </div>

      <h2 className="issue-card__title">{String(issue.title ?? "Untitled issue")}</h2>
      {Boolean(issue.summary) && <p className="issue-card__summary">{String(issue.summary)}</p>}
      {Boolean(issue.description) && (
        <p className="issue-card__desc">
          {String(issue.description).length > 160
            ? String(issue.description).slice(0, 157) + "…"
            : String(issue.description)}
        </p>
      )}
      {Boolean(issue.target_geography) && (
        <p className="issue-card__geo">🌐 {String(issue.target_geography)}</p>
      )}

      <div className="issue-card__footer">
        {isOwner && <span className="issue-card__owner-badge">✦ Your issue</span>}
        <span className="issue-card__cta">View proposals →</span>
      </div>
    </article>
  );
}

/* ─── Filter panel ────────────────────────────────────────────────────────── */
type FilterState = {
  open: boolean; countryCode: string; city: string; urgency_level: string; submission_status: string;
};
const BLANK_FILTER: FilterState = { open: false, countryCode: "", city: "", urgency_level: "", submission_status: "" };

function FilterPanel({
  filter, setFilter, onApply, onClear, busy
}: {
  filter: FilterState;
  setFilter: (f: FilterState) => void;
  onApply: () => void;
  onClear: () => void;
  busy: boolean;
}) {
  function set<K extends keyof FilterState>(k: K, v: FilterState[K]) { setFilter({ ...filter, [k]: v }); }
  const hasActiveFilter = filter.countryCode !== "" || filter.city.trim() !== "" || filter.urgency_level !== "" || filter.submission_status !== "";

  return (
    <div className="filter-panel">
      <div className="filter-panel__row">
        <select
          className="input input--dark"
          style={{ width: "auto", height: "38px" }}
          value={filter.countryCode}
          onChange={(e) => set("countryCode", e.target.value)}
          aria-label="Filter by country"
        >
          <option value="">All countries</option>
          {COUNTRY_OPTIONS.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>

        <input
          className="input input--dark"
          style={{ width: "140px", height: "38px" }}
          type="text"
          placeholder="City"
          maxLength={80}
          value={filter.city}
          onChange={(e) => set("city", e.target.value)}
          aria-label="Filter by city"
        />

        <select
          className="input input--dark"
          style={{ width: "auto", height: "38px" }}
          value={filter.urgency_level}
          onChange={(e) => set("urgency_level", e.target.value)}
          aria-label="Filter by urgency"
        >
          <option value="">Any urgency</option>
          <option value="1">Low</option>
          <option value="2">Medium</option>
          <option value="3">High</option>
          <option value="4">Critical</option>
        </select>

        <div className="filter-panel__actions">
          <button className="btn btn--primary btn--sm" onClick={onApply} disabled={busy}>
            {busy ? "Filtering…" : "Apply"}
          </button>
          {hasActiveFilter && (
            <button className="btn btn--ghost btn--sm" onClick={onClear}>Clear</button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Create issue modal ──────────────────────────────────────────────────── */
type CreateIssueState = {
  open: boolean; title: string; summary: string; description: string;
  countryCode: string; city: string; target_geography: string;
  urgency_level: string; expected_outcomes: string; busy: boolean; error: string | null;
};
const BLANK_FORM: CreateIssueState = {
  open: false, title: "", summary: "", description: "",
  countryCode: "", city: "", target_geography: "",
  urgency_level: "", expected_outcomes: "", busy: false, error: null
};

/* ─── Main page ───────────────────────────────────────────────────────────── */
type Tab = "discover" | "mine";

export function IssuesPage() {
  if (isPreviewMode()) return <PreviewIssuesPage />;

  const { user } = useAuth();
  const roles = getRoleFlags(user.roles);
  const currentUserId = user.user_id ? Number(user.user_id) : null;

  const [tab, setTab] = useState<Tab>("discover");
  const [discoverIssues, setDiscoverIssues] = useState<GovernmentIssue[]>([]);
  const [myIssues, setMyIssues] = useState<GovernmentIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterState>(BLANK_FILTER);
  const [filterBusy, setFilterBusy] = useState(false);
  const [isFiltered, setIsFiltered] = useState(false);
  const [form, setForm] = useState<CreateIssueState>(BLANK_FORM);

  useEffect(() => {
    if (tab !== "discover") return;
    const ctrl = new AbortController();
    setLoading(true); setError(null); setIsFiltered(false);
    getGovernmentIssues(ctrl.signal)
      .then((data) => { setDiscoverIssues(data); setLoading(false); })
      .catch((e) => { if ((e as Error).name !== "AbortError") { setError((e as Error).message); setLoading(false); } });
    return () => ctrl.abort();
  }, [tab]);

  useEffect(() => {
    if (tab !== "mine") return;
    setLoading(true); setError(null);
    getGovernmentMyIssues()
      .then((data) => { setMyIssues(data); setLoading(false); })
      .catch((e) => { setError((e as Error).message); setLoading(false); });
  }, [tab]);

  async function applyFilter() {
    const body: GovernmentIssueFilterBody = {};
    if (filter.countryCode) body.country = countryNameFromCode(filter.countryCode);
    if (filter.city.trim()) body.city = filter.city.trim();
    if (filter.urgency_level) body.urgency_level = Number(filter.urgency_level);
    if (filter.submission_status) body.submission_status = Number(filter.submission_status);
    setFilterBusy(true); setError(null);
    try {
      const data = await filterGovernmentIssues(body);
      setDiscoverIssues(data); setIsFiltered(true);
    } catch (e) {
      setError((e as Error).message);
    } finally { setFilterBusy(false); }
  }

  function clearFilter() {
    setFilter(BLANK_FILTER); setIsFiltered(false); setLoading(true);
    getGovernmentIssues()
      .then((data) => { setDiscoverIssues(data); setLoading(false); })
      .catch((e) => { setError((e as Error).message); setLoading(false); });
  }

  const activeList = tab === "mine" ? myIssues : discoverIssues;
  const filtered = useMemo(() => {
    if (!search.trim()) return activeList;
    const q = search.toLowerCase();
    return activeList.filter((it) =>
      String(it.title ?? "").toLowerCase().includes(q) ||
      String(it.description ?? "").toLowerCase().includes(q) ||
      String(it.country ?? "").toLowerCase().includes(q) ||
      String(it.city ?? "").toLowerCase().includes(q)
    );
  }, [activeList, search]);

  function setF<K extends keyof CreateIssueState>(k: K, v: CreateIssueState[K]) {
    setForm((s) => ({ ...s, [k]: v, error: null }));
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) { setForm((s) => ({ ...s, error: "Title is required." })); return; }
    if (!form.description.trim()) { setForm((s) => ({ ...s, error: "Description is required." })); return; }
    setForm((s) => ({ ...s, busy: true, error: null }));
    try {
      const id = await createGovernmentIssue({
        title: form.title.trim(),
        summary: form.summary.trim() || undefined,
        description: form.description.trim(),
        country: form.countryCode ? countryNameFromCode(form.countryCode) : undefined,
        city: form.city.trim() || undefined,
        target_geography: form.target_geography.trim() || undefined,
        urgency_level: form.urgency_level ? Number(form.urgency_level) : undefined,
        expected_outcomes: form.expected_outcomes.trim() || undefined
      });
      const newIssue: GovernmentIssue = {
        id, title: form.title, description: form.description,
        summary: form.summary || undefined,
        country: form.countryCode ? countryNameFromCode(form.countryCode) : undefined,
        city: form.city || undefined,
        urgency_level: form.urgency_level ? Number(form.urgency_level) : undefined,
        government_user_id: currentUserId ?? undefined
      };
      setDiscoverIssues((prev) => [newIssue, ...prev]);
      setMyIssues((prev) => [newIssue, ...prev]);
      setForm(BLANK_FORM);
    } catch (err) {
      setForm((s) => ({ ...s, busy: false, error: (err as Error).message }));
    }
  }

  const showCreateBtn = roles.government;
  const summaryCards = [
    {
      label: tab === "mine" ? "Owned here" : "Visible now",
      value: String(activeList.length),
      text: tab === "mine" ? "Issues tied to your government workspace." : "Public issues in the marketplace."
    },
    {
      label: "After search",
      value: String(filtered.length),
      text: "Records matching your current search and filters."
    },
    {
      label: roles.government ? "Government mode" : roles.organization ? "Organization mode" : "Individual mode",
      value: roles.government ? "Own + review" : roles.organization ? "Scan + propose" : "Scan + support",
      text: roles.government
        ? "Publish needs, inspect proposals, and manage ownership in one place."
        : roles.organization
          ? "Review open public needs and decide where your team should respond."
          : "Find promising public problems and support the strongest responses."
    }
  ];

  return (
    <ProtectedAppShell
      eyebrow="Government issues"
      title="Issue marketplace"
      subtitle="Browse sustainability challenges, publish new public-sector needs, and manage ownership."
      actions={
        showCreateBtn ? (
          <Link to="/issues/new" className="btn btn--primary btn--sm">
            + Post issue
          </Link>
        ) : undefined
      }
    >
      <div className="issues-root">
        {/* Stats */}
        <div className="stat-band">
          {summaryCards.map((card) => (
            <article key={card.label} className="stat-card stat-card--dark">
              <span className="stat-card__label">{card.label}</span>
              <strong className="stat-card__value">{card.value}</strong>
              <p className="stat-card__text">{card.text}</p>
            </article>
          ))}
        </div>

        {/* Tabs (government only) */}
        {roles.government && (
          <div className="issues-tabs">
            <button className={`issues-tab${tab === "discover" ? " issues-tab--active" : ""}`}
              onClick={() => { setTab("discover"); setSearch(""); }}>
              🌍 Discover
            </button>
            <button className={`issues-tab${tab === "mine" ? " issues-tab--active" : ""}`}
              onClick={() => { setTab("mine"); setSearch(""); }}>
              ✦ My issues
            </button>
          </div>
        )}

        {/* Filter */}
        {tab === "discover" && (
          <FilterPanel filter={filter} setFilter={setFilter} onApply={() => void applyFilter()} onClear={clearFilter} busy={filterBusy} />
        )}
        {tab === "discover" && isFiltered && (
          <div className="filter-active-notice">
            Filtered results —{" "}
            <button onClick={clearFilter}>clear</button>
          </div>
        )}

        {/* Search */}
        <div className="issues-search-row">
          <div className="issues-search-wrap">
            <Search size={16} />
            <input
              className="issues-search"
              type="search"
              placeholder="Search by title, country, city…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search issues"
            />
          </div>
          <div className="issues-count">
            {filtered.length} issue{filtered.length !== 1 ? "s" : ""}
          </div>
        </div>

        {/* Loading skeletons */}
        {loading && (
          <div className="issues-feed">
            {[1, 2, 3].map((n) => (
              <div key={n} className="issue-card issue-card--skeleton">
                <div className="skeleton" style={{ width: "30%", height: 13, marginBottom: 10 }} />
                <div className="skeleton" style={{ width: "70%", height: 20, marginBottom: 8 }} />
                <div className="skeleton" style={{ width: "95%", height: 13 }} />
                <div className="skeleton" style={{ width: "80%", height: 13, marginTop: 4 }} />
              </div>
            ))}
          </div>
        )}

        {error && <div className="error-box">{error}</div>}

        {!loading && !error && filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-state__icon">
              <span style={{ fontSize: "24px" }}>{tab === "mine" ? "✦" : "🌿"}</span>
            </div>
            <p className="empty-state__title">
              {search ? "No issues match your search." : tab === "mine" ? "No issues posted yet." : "No issues found."}
            </p>
            {showCreateBtn && !search && (
              <Link to="/issues/new" className="btn btn--primary">
                Post the first issue
              </Link>
            )}
          </div>
        )}

        {!loading && (
          <div className="issues-feed">
            {filtered.map((issue) => (
              <IssueCard
                key={Number(issue.id ?? Math.random())}
                issue={issue}
                currentUserId={currentUserId}
                isGov={roles.government}
                isMineContext={tab === "mine"}
                onDeleted={(deletedId) => {
                  setDiscoverIssues((prev) => prev.filter((it) => Number(it.id) !== deletedId));
                  setMyIssues((prev) => prev.filter((it) => Number(it.id) !== deletedId));
                }}
              />
            ))}
          </div>
        )}

        {/* Create issue modal */}
        {form.open && (
          <div className="modal-overlay" onClick={() => setForm(BLANK_FORM)} role="dialog" aria-modal="true" aria-label="Create issue">
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal__header">
                <h2 className="modal__title">Post a new issue</h2>
                <button className="btn btn--ghost btn--icon btn--sm" onClick={() => setForm(BLANK_FORM)} aria-label="Close">✕</button>
              </div>
              <div className="modal__body">
                <form onSubmit={(e) => void handleCreate(e)} className="auth-form__fields">
                  {form.error && <div className="auth-form__error" role="alert">{form.error}</div>}

                  <div className="field">
                    <label className="field__label field__label--req">Title</label>
                    <input className="input" value={form.title} onChange={(e) => setF("title", e.target.value)} required />
                  </div>
                  <div className="field">
                    <label className="field__label">Summary</label>
                    <input className="input" value={form.summary} onChange={(e) => setF("summary", e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="field__label field__label--req">Description</label>
                    <textarea className="input" rows={4} value={form.description} onChange={(e) => setF("description", e.target.value)} required />
                  </div>
                  <div className="auth-form__row">
                    <div className="field">
                      <label className="field__label">Country</label>
                      <select className="input" value={form.countryCode} onChange={(e) => setF("countryCode", e.target.value)}>
                        <option value="">Select country</option>
                        {COUNTRY_OPTIONS.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="field">
                      <label className="field__label">City</label>
                      <input className="input" value={form.city} onChange={(e) => setF("city", e.target.value)} />
                    </div>
                  </div>
                  <div className="field">
                    <label className="field__label">Target geography</label>
                    <input className="input" value={form.target_geography} onChange={(e) => setF("target_geography", e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="field__label">Urgency level</label>
                    <select className="input" value={form.urgency_level} onChange={(e) => setF("urgency_level", e.target.value)}>
                      <option value="">None</option>
                      <option value="1">Low</option>
                      <option value="2">Medium</option>
                      <option value="3">High</option>
                      <option value="4">Critical</option>
                    </select>
                  </div>
                  <div className="field">
                    <label className="field__label">Expected outcomes</label>
                    <textarea className="input" rows={2} value={form.expected_outcomes} onChange={(e) => setF("expected_outcomes", e.target.value)} />
                  </div>

                  <div className="modal__footer">
                    <button type="button" className="btn btn--ghost" onClick={() => setForm(BLANK_FORM)}>Cancel</button>
                    <button type="submit" className="btn btn--primary" disabled={form.busy}>
                      {form.busy ? "Posting…" : "Post issue 🌍"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedAppShell>
  );
}
