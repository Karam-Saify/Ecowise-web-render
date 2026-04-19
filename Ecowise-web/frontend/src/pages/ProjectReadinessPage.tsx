import { Download, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  getProjectReadiness,
  listIntelligenceProjects,
  type IntelligenceProject,
  type ReadinessResponse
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

function readinessTone(score: number): string {
  if (score >= 80) return "Strong";
  if (score >= 65) return "Good";
  if (score >= 50) return "Fair";
  return "Needs work";
}

export function ProjectReadinessPage() {
  if (isPreviewMode()) {
    return (
      <ProtectedAppShell
        eyebrow="Projects & intelligence"
        title="Project readiness score"
        subtitle="Preview mode shows a representative readiness report while the live intelligence API is disconnected."
      >
        <div className="projects-page">
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="project-readiness-hero">
                <div className="readiness-radial">
                  <div className="readiness-radial__score">78</div>
                  <div className="readiness-radial__label">Good</div>
                </div>
                <div className="org-side-list">
                  <p>Overall readiness: 78/100</p>
                  <p>Preview mode keeps this screen usable without a live API. Sign in with a real backend session to load live readiness data.</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </ProtectedAppShell>
    );
  }

  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState<IntelligenceProject[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [readiness, setReadiness] = useState<ReadinessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    getProjectReadiness(selectedProjectId)
      .then((data) => {
        setReadiness(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Unable to load readiness report.");
        setLoading(false);
      });
  }, [selectedProjectId]);

  const factors = useMemo(() => {
    const subScores = readiness?.sub_scores ?? {};
    return Object.entries(subScores)
      .map(([label, score]) => ({
        label: formatMetricKey(label),
        score: Math.round(Number(score) * 100) / 100
      }))
      .sort((a, b) => b.score - a.score);
  }, [readiness]);

  const suggestions = readiness?.improvement_suggestions ?? [];
  const blockers = readiness?.blockers ?? [];
  const missingCriticals = readiness?.missing_criticals ?? [];
  const riskFlags = readiness?.risk_flags ?? [];
  const score = readiness?.total_score ?? 0;

  return (
    <ProtectedAppShell
      eyebrow="Projects & intelligence"
      title="Project readiness score"
      subtitle="Evaluate project maturity and identify the next actions that improve delivery readiness."
      actions={
        <>
          <button className="btn btn--secondary btn--sm"><Download size={14} /> Export report</button>
          <button
            className="btn btn--primary btn--sm"
            onClick={() => {
              if (!selectedProjectId) return;
              setLoading(true);
              setError(null);
              getProjectReadiness(selectedProjectId)
                .then((data) => {
                  setReadiness(data);
                  setLoading(false);
                })
                .catch((err) => {
                  setError(err instanceof Error ? err.message : "Unable to refresh readiness report.");
                  setLoading(false);
                });
            }}
          >
            <RotateCcw size={14} /> Recalculate score
          </button>
        </>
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
              <Link
                to={selectedProjectId ? `/intelligence/matching?projectId=${encodeURIComponent(selectedProjectId)}` : "/intelligence/matching"}
                className="btn btn--secondary btn--sm"
              >
                View matching
              </Link>
            </div>
            {selectedProject && (
              <p className="settings-panel__section-desc" style={{ marginTop: 12 }}>
                {[
                  selectedProject.country,
                  selectedProject.sector ? formatMetricKey(selectedProject.sector) : undefined,
                  selectedProject.stage ? formatMetricKey(selectedProject.stage) : undefined
                ].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        </section>

        {error && <div className="auth-form__error">{error}</div>}

        {loading ? (
          <section className="settings-panel">
            <div className="settings-panel__section">Loading readiness report...</div>
          </section>
        ) : readiness ? (
          <>
            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="project-readiness-hero">
                  <div className="readiness-radial">
                    <div className="readiness-radial__score">{Math.round(score)}</div>
                    <div className="readiness-radial__label">{readinessTone(score)}</div>
                  </div>
                  <div className="org-side-list">
                    <p>Overall readiness: {score.toFixed(1)}/100</p>
                    <p>{readiness.improvement_plan || "Readiness plan is available once the intelligence service responds."}</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="settings-panel">
              <div className="settings-panel__section">
                <div className="dashboard__section-title">Factor breakdown</div>
                <div className="project-factor-list">
                  {factors.length === 0 ? (
                    <p className="settings-panel__section-desc">No factor breakdown was returned for this project yet.</p>
                  ) : (
                    factors.map((factor) => (
                      <article key={factor.label} className="project-factor-row">
                        <div className="project-factor-row__head">
                          <strong>{factor.label}</strong>
                          <span>{factor.score.toFixed(1)}</span>
                        </div>
                        <div className="ui-progress"><span className="ui-progress__fill" style={{ width: `${Math.min(100, Math.max(0, factor.score))}%` }} /></div>
                      </article>
                    ))
                  )}
                </div>
              </div>
            </section>

            <div className="dashboard__workflow-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Improvement suggestions</div>
                  <div className="gov-report-list">
                    {suggestions.length === 0 ? (
                      <p className="settings-panel__section-desc">No improvement suggestions returned.</p>
                    ) : (
                      suggestions.map((item) => (
                        <article key={item} className="gov-report-row">
                          <div className="gov-report-row__title">{item}</div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              </section>

              <section className="settings-panel">
                <div className="settings-panel__section">
                  <div className="dashboard__section-title">Risk and blockers</div>
                  <div className="gov-report-list">
                    {riskFlags.length === 0 && blockers.length === 0 && missingCriticals.length === 0 ? (
                      <p className="settings-panel__section-desc">No blockers or risk flags were returned.</p>
                    ) : (
                      [...riskFlags, ...blockers, ...missingCriticals].map((item) => (
                        <article key={item} className="gov-report-row">
                          <div className="gov-report-row__title">{item}</div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              </section>
            </div>
          </>
        ) : (
          <section className="settings-panel">
            <div className="settings-panel__section">
              <p className="settings-panel__section-desc">Select a project to load readiness details.</p>
            </div>
          </section>
        )}
      </div>
    </ProtectedAppShell>
  );
}
