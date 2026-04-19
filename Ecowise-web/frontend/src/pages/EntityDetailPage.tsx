import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getEntityDetail, type EntityDetail } from "../api/entity";

function parseEntitySlug(raw: string | undefined): { entityType: string; entityId: number } | null {
  if (!raw) return null;
  const lastDash = raw.lastIndexOf("-");
  if (lastDash <= 0) return null;
  const entityType = raw.slice(0, lastDash).trim().toLowerCase();
  const entityId = Number(raw.slice(lastDash + 1));
  if (!entityType || Number.isNaN(entityId) || entityId <= 0) return null;
  return { entityType, entityId };
}

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function EntityDetailPage() {
  const { entityId: entitySlug } = useParams();
  const parsed = useMemo(() => parseEntitySlug(entitySlug), [entitySlug]);
  const [detail, setDetail] = useState<EntityDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!parsed) {
      setLoading(false);
      setError("Invalid entity link");
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError("");
    getEntityDetail(parsed.entityType, parsed.entityId, controller.signal)
      .then(setDetail)
      .catch((err: Error) => {
        setDetail(null);
        setError(err.message || "Failed to load entity detail");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [parsed]);

  return (
    <ProtectedAppShell
      eyebrow="Projects & intelligence"
      title="Entity detail"
      subtitle="Drill down into one entity's role, recent activity, and collaboration footprint."
      actions={<Link to="/intelligence/analytics" className="btn btn--secondary btn--sm">Back to analytics</Link>}
    >
      <div className="projects-page" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {loading ? (
          <section className="settings-panel">
            <div className="settings-panel__section" style={{ opacity: 0.65 }}>Loading entity detail...</div>
          </section>
        ) : error ? (
          <section className="settings-panel">
            <div className="settings-panel__section" style={{ color: "#b42318" }}>{error}</div>
          </section>
        ) : !detail ? (
          <section className="settings-panel">
            <div className="settings-panel__section">Entity not found.</div>
          </section>
        ) : (
          <>
            <section className="project-detail-hero">
              <div>
                <div className="profile-card__links">
                  {detail.badges.length === 0 ? (
                    <span className="ui-badge ui-badge--category">{detail.entity_type}</span>
                  ) : (
                    detail.badges.map((badge) => (
                      <span key={badge} className="ui-badge ui-badge--category">{badge}</span>
                    ))
                  )}
                </div>
                <h2>{detail.title}</h2>
                <p>{detail.subtitle || detail.location || "Ecowise entity"}</p>
                {detail.description ? <p style={{ maxWidth: 720 }}>{detail.description}</p> : null}
              </div>
              <div className="org-side-list">
                <p>{detail.location || "Location not available"}</p>
                <p>{detail.graph.nodes} graph nodes</p>
                <p>{detail.graph.edges} graph edges</p>
              </div>
            </section>

            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title">Key metrics</div>
                <div className="stat-band" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", marginTop: 18 }}>
                  {detail.metrics.map((metric) => (
                    <article key={metric.label} className="stat-card">
                      <span className="stat-card__label">{metric.label}</span>
                      <strong className="stat-card__value">{metric.value}</strong>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <div className="dashboard__workflow-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Activity timeline</div>
                  <div className="gov-report-list">
                    {detail.activity.length === 0 ? (
                      <article className="gov-report-row">
                        <div>
                          <div className="gov-report-row__title">No recent activity found</div>
                          <div className="gov-report-row__meta">Once events are emitted, they will appear here.</div>
                        </div>
                      </article>
                    ) : (
                      detail.activity.map((item) => (
                        <article key={`${item.text}-${item.created_on}`} className="gov-report-row">
                          <div>
                            <div className="gov-report-row__title">{item.text}</div>
                            <div className="gov-report-row__meta">{formatDate(item.created_on)}</div>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              </section>

              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Connection graph</div>
                  <div className="graph-placeholder">
                    <div className="graph-placeholder__title">{detail.graph.nodes} nodes connected to this entity</div>
                    <div className="graph-placeholder__text">
                      This summary keeps the graph view lightweight on Render while still exposing relationship density.
                    </div>
                    <div className="profile-card__links" style={{ marginTop: 16 }}>
                      <span className="ui-badge ui-badge--accepted">{detail.graph.edges} edges</span>
                      <span className="ui-badge ui-badge--category">{detail.partners.length} partners</span>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title">Collaboration partners</div>
                <div className="org-contributor-grid">
                  {detail.partners.length === 0 ? (
                    <article className="org-contributor-card">
                      <div>
                        <div className="org-contributor-card__name">No connected partners yet</div>
                        <div className="org-contributor-card__meta">Related entities will show up here as the graph grows.</div>
                      </div>
                    </article>
                  ) : (
                    detail.partners.map((partner) => (
                      <Link
                        key={`${partner.type}-${partner.id}`}
                        to={partner.route}
                        className="org-contributor-card"
                        style={{ color: "inherit", textDecoration: "none" }}
                      >
                        <div className="profile-card__avatar" style={{ width: 48, height: 48, marginBottom: 0, fontSize: 16 }}>
                          {partner.name.charAt(0)}
                        </div>
                        <div>
                          <div className="org-contributor-card__name">{partner.name}</div>
                          <div className="org-contributor-card__meta">{partner.meta || partner.type}</div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </ProtectedAppShell>
  );
}
