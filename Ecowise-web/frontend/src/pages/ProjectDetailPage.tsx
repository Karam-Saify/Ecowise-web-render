import { ArrowLeft, FileCheck, HandCoins, Plus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getProjectByID,
  getProjectImpactEvidence,
  getProjectCollaborationRequests,
  getProjectFundingInterests,
  submitImpactEvidence,
  type Project,
  type ImpactEvidence,
  type CollaborationRequest,
  type ProjectFundingInterest,
} from "../api/project";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { useAuth } from "../auth/AuthContext";
import { getRoleFlags } from "../lib/roles";

function formatDate(iso: string) {
  try { return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); }
  catch { return ""; }
}

type EvidenceForm = { title: string; description: string; evidence_type: string; file_url: string; issued_by: string };
const EMPTY_FORM: EvidenceForm = { title: "", description: "", evidence_type: "report", file_url: "", issued_by: "" };

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const id = Number(projectId);
  const { user } = useAuth();
  const flags = getRoleFlags(user.roles);

  const [project, setProject] = useState<Project | null>(null);
  const [evidence, setEvidence] = useState<ImpactEvidence[]>([]);
  const [collabRequests, setCollabRequests] = useState<CollaborationRequest[]>([]);
  const [funding, setFunding] = useState<ProjectFundingInterest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showEvidenceForm, setShowEvidenceForm] = useState(false);
  const [evidenceForm, setEvidenceForm] = useState<EvidenceForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!id) { setError("Invalid project ID"); setLoading(false); return; }
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);

    Promise.all([
      getProjectByID(id, ctrl.signal),
      getProjectImpactEvidence(id, ctrl.signal),
      getProjectCollaborationRequests(id, ctrl.signal),
      getProjectFundingInterests(id, ctrl.signal),
    ])
      .then(([proj, ev, collab, fund]) => {
        setProject(proj);
        setEvidence(ev);
        setCollabRequests(collab);
        setFunding(fund);
      })
      .catch((err: Error) => { if (err.name !== "AbortError") setError(err.message); })
      .finally(() => setLoading(false));

    return () => ctrl.abort();
  }, [id]);

  async function handleEvidenceSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!project) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      await submitImpactEvidence({
        project_id: project.id,
        title: evidenceForm.title,
        description: evidenceForm.description,
        evidence_type: evidenceForm.evidence_type,
        file_url: evidenceForm.file_url,
        issued_by: evidenceForm.issued_by,
      });
      const refreshed = await getProjectImpactEvidence(project.id);
      setEvidence(refreshed);
      setEvidenceForm(EMPTY_FORM);
      setShowEvidenceForm(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Submit failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ProtectedAppShell
      eyebrow="Projects & intelligence"
      title="Project detail"
      subtitle="Track accepted work as it moves from winning proposal into accountable delivery."
      actions={
        <Link to="/government/projects" className="btn btn--secondary btn--sm">
          <ArrowLeft size={14} /> Back to projects
        </Link>
      }
    >
      <div className="projects-page">
        {loading && <div className="ui-empty-state">Loading project…</div>}
        {error && <div className="ui-error-state">{error}</div>}
        {!loading && !error && !project && <div className="ui-empty-state">Project not found.</div>}

        {!loading && !error && project && (
          <>
            <section className="project-detail-hero">
              <div>
                <div className="profile-card__links">
                  <span className="ui-badge ui-badge--accepted">Accepted</span>
                  <span className="ui-badge ui-badge--review">Active</span>
                </div>
                <h2>{project.title}</h2>
                <p>{project.summary}</p>
              </div>
              <div className="project-detail-hero__actions">
                <Link
                  to={`/intelligence/readiness?projectId=${project.id}`}
                  className="btn btn--secondary btn--sm"
                >
                  View readiness report
                </Link>
                <Link
                  to={`/intelligence/matching?projectId=${project.id}`}
                  className="btn btn--ghost btn--sm"
                >
                  View matches
                </Link>
              </div>
            </section>

            {/* Core overview */}
            <div className="dashboard__workflow-grid" style={{ gridTemplateColumns: "1fr 0.9fr" }}>
              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Project overview</div>
                  <div className="project-overview-grid">
                    <div className="project-overview-grid__item"><span>Country</span><strong>{project.country || "—"}</strong></div>
                    {project.city && <div className="project-overview-grid__item"><span>City</span><strong>{project.city}</strong></div>}
                    {project.funding_needed_amount && (
                      <div className="project-overview-grid__item">
                        <span>Budget needed</span>
                        <strong>{project.funding_needed_amount} {project.funding_currency}</strong>
                      </div>
                    )}
                    {project.target_geography && (
                      <div className="project-overview-grid__item"><span>Target geography</span><strong>{project.target_geography}</strong></div>
                    )}
                    <div className="project-overview-grid__item">
                      <span>Created</span>
                      <strong>{formatDate(project.created_on)}</strong>
                    </div>
                  </div>
                </div>
              </section>

              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Implementation needs</div>
                  <p style={{ fontSize: "0.875rem", lineHeight: 1.6 }}>
                    {project.implementation_needs || "No implementation needs recorded."}
                  </p>
                  {project.partnership_intent && (
                    <>
                      <div className="dashboard__section-title" style={{ marginTop: 16 }}>Partnership intent</div>
                      <p style={{ fontSize: "0.875rem", lineHeight: 1.6 }}>{project.partnership_intent}</p>
                    </>
                  )}
                </div>
              </section>
            </div>

            {project.description && (
              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Description</div>
                  <p style={{ fontSize: "0.875rem", lineHeight: 1.6 }}>{project.description}</p>
                </div>
              </section>
            )}

            {/* Funding interests */}
            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <HandCoins size={16} /> Funding interests
                  <span className="messaging-sidebar__count">{funding.length}</span>
                </div>
                {funding.length === 0 ? (
                  <p className="settings-panel__section-desc">No funding interests recorded yet.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                    {funding.map((f) => (
                      <article key={f.id} className="dashboard__workflow-card">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div>
                            <div className="dashboard__workflow-card-title">
                              {f.amount_min && f.amount_max
                                ? `${f.currency_code} ${f.amount_min} – ${f.amount_max}`
                                : f.amount_min
                                  ? `${f.currency_code} ${f.amount_min}+`
                                  : "Amount not specified"}
                            </div>
                            {f.note && <p className="dashboard__workflow-card-text">{f.note}</p>}
                          </div>
                          <span className="ui-badge">{formatDate(f.created_on)}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Collaboration requests */}
            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Users size={16} /> Collaboration requests
                  <span className="messaging-sidebar__count">{collabRequests.length}</span>
                </div>
                {collabRequests.length === 0 ? (
                  <p className="settings-panel__section-desc">No collaboration requests on this project.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                    {collabRequests.map((req) => (
                      <article key={req.id} className="dashboard__workflow-card">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div>
                            <div className="dashboard__workflow-card-title">{req.request_type || "Collaboration request"}</div>
                            {req.message && <p className="dashboard__workflow-card-text">{req.message}</p>}
                          </div>
                          <span className={`ui-badge ${req.request_status === "accepted" ? "ui-badge--accepted" : "ui-badge--review"}`}>
                            {req.request_status}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Impact evidence */}
            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <FileCheck size={16} /> Impact evidence
                  <span className="messaging-sidebar__count">{evidence.length}</span>
                  {flags.organization && (
                    <button
                      className="btn btn--ghost btn--sm"
                      style={{ marginLeft: "auto" }}
                      onClick={() => setShowEvidenceForm((v) => !v)}
                    >
                      <Plus size={13} /> Submit evidence
                    </button>
                  )}
                </div>

                {showEvidenceForm && flags.organization && (
                  <form onSubmit={handleEvidenceSubmit} style={{ display: "flex", flexDirection: "column", gap: 10, margin: "12px 0", padding: 16, background: "var(--clr-surface-raised)", borderRadius: 8 }}>
                    <div className="settings-form__row">
                      <label className="settings-form__label">Title *</label>
                      <input
                        className="settings-form__input"
                        required
                        value={evidenceForm.title}
                        onChange={(e) => setEvidenceForm((f) => ({ ...f, title: e.target.value }))}
                        placeholder="e.g. Q1 Impact Report"
                      />
                    </div>
                    <div className="settings-form__row">
                      <label className="settings-form__label">Description</label>
                      <textarea
                        className="settings-form__input"
                        rows={3}
                        value={evidenceForm.description}
                        onChange={(e) => setEvidenceForm((f) => ({ ...f, description: e.target.value }))}
                        placeholder="Summarise the evidence…"
                      />
                    </div>
                    <div className="settings-form__row">
                      <label className="settings-form__label">Evidence type</label>
                      <select
                        className="settings-form__input"
                        value={evidenceForm.evidence_type}
                        onChange={(e) => setEvidenceForm((f) => ({ ...f, evidence_type: e.target.value }))}
                      >
                        <option value="report">Report</option>
                        <option value="certificate">Certificate</option>
                        <option value="audit">Audit</option>
                        <option value="photo">Photo</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="settings-form__row">
                      <label className="settings-form__label">File URL</label>
                      <input
                        className="settings-form__input"
                        type="url"
                        value={evidenceForm.file_url}
                        onChange={(e) => setEvidenceForm((f) => ({ ...f, file_url: e.target.value }))}
                        placeholder="https://…"
                      />
                    </div>
                    <div className="settings-form__row">
                      <label className="settings-form__label">Issued by</label>
                      <input
                        className="settings-form__input"
                        value={evidenceForm.issued_by}
                        onChange={(e) => setEvidenceForm((f) => ({ ...f, issued_by: e.target.value }))}
                        placeholder="e.g. Independent auditor name"
                      />
                    </div>
                    {submitError && <p style={{ color: "var(--clr-error)", fontSize: "0.85rem" }}>{submitError}</p>}
                    <div style={{ display: "flex", gap: 8 }}>
                      <button type="submit" className="btn btn--primary btn--sm" disabled={submitting}>
                        {submitting ? "Submitting…" : "Submit evidence"}
                      </button>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowEvidenceForm(false)}>
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {evidence.length === 0 ? (
                  <p className="settings-panel__section-desc">No impact evidence submitted yet.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                    {evidence.map((ev) => (
                      <article key={ev.id} className="dashboard__workflow-card">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div>
                            <div className="dashboard__workflow-card-title">{ev.title}</div>
                            {ev.description && <p className="dashboard__workflow-card-text">{ev.description}</p>}
                            {ev.issued_by && <p className="dashboard__workflow-card-text">Issued by: {ev.issued_by}</p>}
                          </div>
                          <span className={`ui-badge ${ev.verified_status === "verified" ? "ui-badge--accepted" : "ui-badge--review"}`}>
                            {ev.verified_status || "pending"}
                          </span>
                        </div>
                        {ev.file_url && (
                          <a href={ev.file_url} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm" style={{ marginTop: 8, display: "inline-flex" }}>
                            View file →
                          </a>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <div style={{ marginTop: 8 }}>
              <Link to={`/projects/${project.id}/milestones`} className="btn btn--secondary btn--sm">
                Open milestones &amp; tasks
              </Link>
            </div>
          </>
        )}
      </div>
    </ProtectedAppShell>
  );
}
