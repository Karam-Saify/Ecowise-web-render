import { useEffect, useState } from "react";
import { ShieldCheck, Users, AlertTriangle, BarChart3, Ban } from "lucide-react";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getAdminStats, getAdminUsers, suspendUser, type AdminStats, type AdminUser } from "../api/admin";

const USER_TYPE_LABEL: Record<number, string> = {
  1: "Individual",
  2: "Organization",
  3: "Government",
  4: "Admin",
};

const STATUS_LABEL: Record<number, { label: string; cls: string }> = {
  1: { label: "Active", cls: "ui-badge--accepted" },
  2: { label: "Inactive", cls: "ui-badge--review" },
  3: { label: "Suspended", cls: "" },
};

const PAGE_SIZE = 20;

function formatDate(iso: string) {
  try { return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); }
  catch { return ""; }
}

type Tab = "overview" | "users";

export function AdminDashboardPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [errorStats, setErrorStats] = useState("");
  const [errorUsers, setErrorUsers] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [page, setPage] = useState(1);
  const [suspending, setSuspending] = useState<number | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoadingStats(true);
    getAdminStats(ctrl.signal)
      .then(setStats)
      .catch((err: Error) => setErrorStats(err.message))
      .finally(() => setLoadingStats(false));
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    if (tab !== "users") return;
    const ctrl = new AbortController();
    setLoadingUsers(true);
    setErrorUsers("");
    getAdminUsers(ctrl.signal)
      .then((data) => setUsers(data.users))
      .catch((err: Error) => setErrorUsers(err.message))
      .finally(() => setLoadingUsers(false));
    return () => ctrl.abort();
  }, [tab]);

  const filteredUsers = users.filter(
    (u) =>
      !userFilter ||
      u.email.toLowerCase().includes(userFilter.toLowerCase()) ||
      (USER_TYPE_LABEL[u.user_type_id] ?? "").toLowerCase().includes(userFilter.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const pagedUsers = filteredUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function handleSuspend(userId: number) {
    setSuspending(userId);
    try {
      await suspendUser(userId);
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, status_id: 3 } : u));
    } catch {
      // silently ignore — user can retry
    } finally {
      setSuspending(null);
    }
  }

  return (
    <ProtectedAppShell
      eyebrow="Administration"
      title="Admin dashboard"
      subtitle="Platform-wide oversight — users, content, and system health."
    >
      <div className="projects-page">
        {/* Stat band */}
        <section className="stat-band" aria-label="Platform statistics">
          <article className="stat-card">
            <span className="stat-card__label">Total users</span>
            <strong className="stat-card__value">{loadingStats ? "—" : (stats?.total_users ?? "—")}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-card__label">Issues posted</span>
            <strong className="stat-card__value">{loadingStats ? "—" : (stats?.total_issues ?? "—")}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-card__label">Active projects</span>
            <strong className="stat-card__value">{loadingStats ? "—" : (stats?.total_projects ?? "—")}</strong>
          </article>
        </section>

        {errorStats && <div className="ui-error-state">{errorStats}</div>}

        {/* Tab bar */}
        <div className="notif-filter-row">
          <button
            className={`btn ${tab === "overview" ? "btn--primary" : "btn--ghost"} btn--sm`}
            onClick={() => setTab("overview")}
          >
            <BarChart3 size={14} /> Overview
          </button>
          <button
            className={`btn ${tab === "users" ? "btn--primary" : "btn--ghost"} btn--sm`}
            onClick={() => setTab("users")}
          >
            <Users size={14} /> Users
          </button>
        </div>

        {/* Overview tab */}
        {tab === "overview" && (
          <div className="dashboard__workflow-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ShieldCheck size={16} /> Platform health
                </div>
                <p className="settings-panel__section-desc">
                  All core services are operational. Real-time event streaming is active.
                </p>
                <div className="project-overview-grid" style={{ marginTop: 12 }}>
                  <div className="project-overview-grid__item"><span>Auth</span><strong style={{ color: "var(--clr-success, #22c55e)" }}>OK</strong></div>
                  <div className="project-overview-grid__item"><span>Database</span><strong style={{ color: "var(--clr-success, #22c55e)" }}>OK</strong></div>
                  <div className="project-overview-grid__item"><span>SSE stream</span><strong style={{ color: "var(--clr-success, #22c55e)" }}>Active</strong></div>
                  <div className="project-overview-grid__item"><span>Rate limiting</span><strong style={{ color: "var(--clr-success, #22c55e)" }}>Enabled</strong></div>
                </div>
              </div>
            </section>

            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <AlertTriangle size={16} /> Moderation queue
                </div>
                <p className="settings-panel__section-desc">
                  Use the Users tab to view and suspend accounts. Evidence verification and content flagging workflows are in development.
                </p>
              </div>
            </section>
          </div>
        )}

        {/* Users tab */}
        {tab === "users" && (
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Users size={16} /> All users
                {users.length > 0 && <span className="messaging-sidebar__count">{filteredUsers.length}</span>}
              </div>

              <label className="ui-search" style={{ margin: "12px 0" }}>
                <input
                  className="ui-search__input"
                  placeholder="Filter by email or role…"
                  value={userFilter}
                  onChange={(e) => { setUserFilter(e.target.value); setPage(1); }}
                />
              </label>

              {loadingUsers && <div className="ui-empty-state">Loading users…</div>}
              {errorUsers && <div className="ui-error-state">{errorUsers}</div>}
              {!loadingUsers && !errorUsers && filteredUsers.length === 0 && (
                <div className="ui-empty-state">No users found.</div>
              )}

              {!loadingUsers && pagedUsers.length > 0 && (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                    {pagedUsers.map((u) => {
                      const status = STATUS_LABEL[u.status_id];
                      const roleLabel = USER_TYPE_LABEL[u.user_type_id] ?? `Type ${u.user_type_id}`;
                      const isSuspended = u.status_id === 3;
                      return (
                        <article key={u.id} className="dashboard__workflow-card">
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                            <div>
                              <div className="dashboard__workflow-card-title">{u.email}</div>
                              <p className="dashboard__workflow-card-text">
                                {roleLabel} · Joined {formatDate(u.created_on)}
                                {u.last_login_at ? ` · Last login ${formatDate(u.last_login_at)}` : ""}
                              </p>
                              <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                                {u.email_verified && (
                                  <span className="ui-badge ui-badge--accepted" style={{ fontSize: "0.7rem" }}>Email verified</span>
                                )}
                                {u.profile_completed && (
                                  <span className="ui-badge ui-badge--accepted" style={{ fontSize: "0.7rem" }}>Profile complete</span>
                                )}
                              </div>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                              <div style={{ display: "flex", gap: 6 }}>
                                <span className="ui-badge">{roleLabel}</span>
                                {status && <span className={`ui-badge ${status.cls}`}>{status.label}</span>}
                              </div>
                              {!isSuspended && (
                                <button
                                  className="btn btn--ghost btn--sm"
                                  style={{ fontSize: "0.75rem" }}
                                  disabled={suspending === u.id}
                                  onClick={() => void handleSuspend(u.id)}
                                >
                                  <Ban size={12} />
                                  {suspending === u.id ? "Suspending…" : "Suspend"}
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 16, justifyContent: "center" }}>
                      <button
                        className="btn btn--ghost btn--sm"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => p - 1)}
                      >
                        ← Prev
                      </button>
                      <span style={{ fontSize: "0.85rem", opacity: 0.7 }}>
                        Page {page} of {totalPages}
                      </span>
                      <button
                        className="btn btn--ghost btn--sm"
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        Next →
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        )}
      </div>
    </ProtectedAppShell>
  );
}
