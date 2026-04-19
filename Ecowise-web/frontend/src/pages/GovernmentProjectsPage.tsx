import { Download, FolderKanban } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listProjects, type Project } from "../api/project";
import { ProtectedAppShell } from "../components/ProtectedAppShell";

const FILTERS = ["All", "Active"] as const;

export function GovernmentProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    listProjects(controller.signal)
      .then(setProjects)
      .catch((err: Error) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <ProtectedAppShell
      eyebrow="Government operations"
      title="Active projects"
      subtitle="Track implementation of accepted solutions and keep delivery risk visible."
      actions={
        <>
          <button className="btn btn--secondary btn--sm"><Download size={14} /> Export report</button>
          <Link to="/government/reports" className="btn btn--primary btn--sm">Open reporting</Link>
        </>
      }
    >
      <div className="gov-page">
        <div className="notif-filter-row">
          {FILTERS.map((filter, index) => (
            <button key={filter} className={`btn ${index === 0 ? "btn--primary" : "btn--ghost"} btn--sm`}>{filter}</button>
          ))}
        </div>

        {loading && <div className="ui-empty-state">Loading projects…</div>}
        {error && <div className="ui-error-state">{error}</div>}

        {!loading && !error && projects.length === 0 && (
          <div className="ui-empty-state">
            <p>No projects yet. Projects appear here after a proposal is accepted.</p>
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <section className="gov-project-grid">
            {projects.map((project) => (
              <article key={project.id} className="project-card gov-project-card">
                <div className="gov-project-card__badge-row">
                  <span className="ui-badge ui-badge--teal">Active</span>
                </div>
                <div className="project-card__header" style={{ marginBottom: 8 }}>
                  <div className="gov-project-card__icon"><FolderKanban size={18} /></div>
                  <div>
                    <div className="project-card__title">{project.title}</div>
                    <div className="project-card__org">{project.country}{project.city ? ` · ${project.city}` : ""}</div>
                  </div>
                </div>
                {project.summary && (
                  <div className="gov-project-card__meta">{project.summary}</div>
                )}
                <div className="gov-project-card__footer">
                  <span>{project.funding_needed_amount ? `${project.funding_needed_amount} ${project.funding_currency}` : ""}</span>
                  <Link to={`/projects/${project.id}`} className="btn btn--ghost btn--sm">View details</Link>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </ProtectedAppShell>
  );
}
