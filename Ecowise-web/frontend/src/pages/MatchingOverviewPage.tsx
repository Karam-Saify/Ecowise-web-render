import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  getContributorMatches,
  getGrantMatches,
  getInvestorMatches,
  listIntelligenceProjects,
  type GrantResult,
  type IntelligenceProject,
  type MatchResult
} from "../api/intelligence";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { isPreviewMode } from "../lib/session";

function formatMetricKey(value: string): string {
  return value
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function scoreWidth(value: number): string {
  const scaled = value <= 1 ? value * 100 : value;
  const normalized = Math.max(0, Math.min(100, scaled));
  return `${normalized}%`;
}

function scoreLabel(value: number): string {
  const scaled = value <= 1 ? value * 100 : value;
  return `${scaled.toFixed(1)}%`;
}

export function MatchingOverviewPage() {
  if (isPreviewMode()) {
    return (
      <ProtectedAppShell
        eyebrow="Projects & intelligence"
        title="Matching & recommendations"
        subtitle="Preview mode shows representative matching cards until the live intelligence API is connected."
      >
        <div className="projects-page">
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Preview matching</div>
              <p className="settings-panel__section-desc">
                Sign in with a live backend session to load real investor, grant, and contributor recommendations through the Go API.
              </p>
            </div>
          </section>
        </div>
      </ProtectedAppShell>
    );
  }

  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState<IntelligenceProject[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [investors, setInvestors] = useState<MatchResult[]>([]);
  const [grants, setGrants] = useState<GrantResult[]>([]);
  const [contributors, setContributors] = useState<MatchResult[]>([]);

  const requestedProjectId = searchParams.get("projectId") ?? "";
  const selectedProjectId = useMemo(() => {
    if (requestedProjectId && (projects.length === 0 || projects.some((project) => project.project_id === requestedProjectId))) {
      return requestedProjectId;
    }
    return projects[0]?.project_id || "";
  }, [projects, requestedProjectId]);
  const selectedProject = useMemo(
    () => projects.find((project) => project.project_id === selectedProjectId) ?? null,
    [projects, selectedProjectId]
  );

  useEffect(() => {
    const controller = new AbortController();
    setCatalogLoading(true);
    listIntelligenceProjects(controller.signal)
      .then((items) => {
        setProjects(items);
        setCatalogLoading(false);
        const hasRequestedProject = requestedProjectId && items.some((project) => project.project_id === requestedProjectId);
        if ((!requestedProjectId || !hasRequestedProject) && items[0]?.project_id) {
          setSearchParams({ projectId: items[0].project_id }, { replace: true });
        }
      })
      .catch((err) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Unable to load intelligence projects.");
        setCatalogLoading(false);
      });
    return () => controller.abort();
  }, [requestedProjectId, setSearchParams]);

  useEffect(() => {
    if (!selectedProjectId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    Promise.all([
      getInvestorMatches(selectedProjectId, 5),
      getGrantMatches(selectedProjectId, 5),
      getContributorMatches(selectedProjectId, 5)
    ])
      .then(([investorMatches, grantMatches, contributorMatches]) => {
        setInvestors(investorMatches);
        setGrants(grantMatches);
        setContributors(contributorMatches);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Unable to load matching results.");
        setLoading(false);
      });
  }, [selectedProjectId]);

  return (
    <ProtectedAppShell
      eyebrow="Projects & intelligence"
      title="Matching & recommendations"
      subtitle="Discover funding, contributors, and partnership opportunities around the current project."
      actions={
        <Link
          to={selectedProjectId ? `/intelligence/readiness?projectId=${encodeURIComponent(selectedProjectId)}` : "/intelligence/readiness"}
          className="btn btn--secondary btn--sm"
        >
          View readiness
        </Link>
      }
    >
      <div className="projects-page">
        <section className="settings-panel">
          <div className="settings-panel__section">
            <div className="dashboard__section-title">Project selection</div>
            <div className="auth-form__row" style={{ marginTop: 18, alignItems: "end" }}>
              <div className="field" style={{ flex: 1 }}>
                <label className="field__label">Intelligence project</label>
                <select
                  className="input"
                  value={selectedProjectId}
                  disabled={catalogLoading || projects.length === 0}
                  onChange={(event) => setSearchParams({ projectId: event.target.value })}
                >
                  {projects.length === 0 ? (
                    <option value="">{catalogLoading ? "Loading projects..." : "No projects available"}</option>
                  ) : (
                    projects.map((project) => (
                      <option key={project.project_id} value={project.project_id}>
                        {project.project_title}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>
            {selectedProject && (
              <p className="settings-panel__section-desc" style={{ marginTop: 12 }}>
                {[
                  selectedProject.country,
                  selectedProject.sector ? formatMetricKey(selectedProject.sector) : undefined,
                  selectedProject.stage ? formatMetricKey(selectedProject.stage) : undefined,
                  selectedProject.sdg_alignment
                ].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        </section>

        {error && <div className="auth-form__error">{error}</div>}

        {loading ? (
          <section className="settings-panel">
            <div className="settings-panel__section">Loading matching results...</div>
          </section>
        ) : (
          <>
            <div className="dashboard__workflow-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Investor matching</div>
                  <div className="org-proposal-list" style={{ marginTop: 18 }}>
                    {investors.length === 0 ? (
                      <p className="settings-panel__section-desc">No investor matches were returned for this project.</p>
                    ) : (
                      investors.map((item) => (
                        <article key={item.id} className="match-card">
                          <div className="match-card__confidence">{scoreLabel(item.total_score)} match</div>
                          <strong>{item.name}</strong>
                          <p>{item.rationale}</p>
                          <div className="match-bar"><span className="match-bar__fill" style={{ width: scoreWidth(item.total_score) }} /></div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              </section>

              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Grant matching</div>
                  <div className="org-proposal-list" style={{ marginTop: 18 }}>
                    {grants.length === 0 ? (
                      <p className="settings-panel__section-desc">No grant results were returned for this project.</p>
                    ) : (
                      grants.map((item) => (
                        <article key={item.id} className="match-card">
                          <strong>{item.title}</strong>
                          <p>{item.rationale}</p>
                          <div className="gov-report-row__meta">
                            {[
                              item.funder,
                              item.application_complexity,
                              `${item.relevance_score.toFixed(1)} relevance`
                            ].filter(Boolean).join(" · ")}
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              </section>
            </div>

            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title">Contributor matching</div>
                <div className="org-contributor-grid">
                  {contributors.length === 0 ? (
                    <p className="settings-panel__section-desc">No contributor matches were returned for this project.</p>
                  ) : (
                    contributors.map((item) => (
                      <article key={item.id} className="org-contributor-card">
                        <div className="profile-card__avatar" style={{ width: 48, height: 48, marginBottom: 0, fontSize: 16 }}>
                          {item.name.charAt(0)}
                        </div>
                        <div>
                          <div className="org-contributor-card__name">{item.name}</div>
                          <div className="org-contributor-card__meta">{item.rationale}</div>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </div>
            </section>

            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title">How matching works</div>
                <p className="settings-panel__section-desc">
                  These results are coming from the live intelligence service through the Go API. Scores are based on the selected project&apos;s structure, sector, stage, and related retrieval context.
                </p>
              </div>
            </section>
          </>
        )}
      </div>
    </ProtectedAppShell>
  );
}
