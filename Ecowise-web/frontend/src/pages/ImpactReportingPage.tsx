import { useEffect, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getGovernmentReports, type GovernmentReportsResponse } from "../api/impact_reporting";

const OUTCOMES = [
  { label: "Climate", value: "45%" },
  { label: "Infrastructure", value: "30%" },
  { label: "Social", value: "25%" }
] as const;

export function ImpactReportingPage() {
  const [data, setData] = useState<GovernmentReportsResponse | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getGovernmentReports(controller.signal)
      .then(setData)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const metrics = data
    ? [
        { label: "Total projects", value: String(data.total_projects), text: "All projects you own across all stages." },
        { label: "Active projects", value: String(data.active_projects), text: "Delivery work currently in motion." },
        { label: "Other projects", value: String(data.other_projects), text: "Completed, paused, or pending projects." },
        { label: "Contributors involved", value: "—", text: "Individuals who showed support or active contribution interest." }
      ]
    : [
        { label: "Projects completed", value: "12", text: "Accepted solutions already closed with documented outcomes." },
        { label: "Active projects", value: "8", text: "Delivery work currently in motion across public teams and organizations." },
        { label: "Total investment", value: "$12M", text: "Combined budget exposure across the current reporting period." },
        { label: "Contributors involved", value: "156", text: "Individuals who showed support or active contribution interest." }
      ];

  const projects = data?.projects ?? [];

  return (
    <ProtectedAppShell
      eyebrow="Government operations"
      title="Impact reporting"
      subtitle="Communicate outcomes, progress, and evidence to stakeholders with one reporting surface."
      actions={
        <>
          <button className="btn btn--secondary btn--sm"><Download size={14} /> Export PDF</button>
          <button className="btn btn--primary btn--sm"><Share2 size={14} /> Share</button>
        </>
      }
    >
      <div className="gov-page">
        <div className="notif-filter-row">
          <button className="btn btn--primary btn--sm">2026</button>
          <button className="btn btn--ghost btn--sm">Q1</button>
        </div>

        <div className="dashboard__workflow-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Key metrics</div>
              <div className="stat-band" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 18 }}>
                {metrics.map((metric) => (
                  <article key={metric.label} className="stat-card">
                    <span className="stat-card__label">{metric.label}</span>
                    <strong className="stat-card__value">{metric.value}</strong>
                    <p className="stat-card__text">{metric.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Outcome summary</div>
              <div className="gov-report-donut">
                <div className="ui-donut">
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <circle cx="60" cy="60" r="42" className="ui-donut__track" />
                    <circle cx="60" cy="60" r="42" className="ui-donut__value" strokeDasharray="190 264" />
                  </svg>
                  <div className="ui-donut__center">
                    <strong>100%</strong>
                    <span>outcomes</span>
                  </div>
                </div>
                <div className="gov-report-legend">
                  {OUTCOMES.map((item) => (
                    <div key={item.label} className="gov-report-legend__item">
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="settings-panel">
          <div className="settings-panel__section">
            <div className="dashboard__section-title">Project outcomes</div>
            <div className="gov-report-list">
              {projects.length > 0
                ? projects.map((p) => (
                    <article key={p.id} className="gov-report-row">
                      <div>
                        <div className="gov-report-row__title">{p.title}</div>
                        <div className="gov-report-row__meta">{p.country} · Stage {p.stage_id}</div>
                      </div>
                      <button className="btn btn--ghost btn--sm">Expand</button>
                    </article>
                  ))
                : ["Urban greening initiative improved public-space cooling coverage in three districts.",
                    "Coastal adaptation program completed evidence review and moved into milestone four.",
                    "Waste acceleration program remains under watch due to procurement delays."].map((row) => (
                    <article key={row} className="gov-report-row">
                      <div>
                        <div className="gov-report-row__title">{row}</div>
                        <div className="gov-report-row__meta">Expandable reporting row ready for backend data.</div>
                      </div>
                      <button className="btn btn--ghost btn--sm">Expand</button>
                    </article>
                  ))
              }
            </div>
          </div>
        </section>

        <section className="settings-panel">
          <div className="settings-panel__section">
            <div className="dashboard__section-title">Evidence & documentation</div>
            <div className="gov-evidence-grid">
              {["Field report.pdf", "Monitoring dashboard.png", "Milestone brief.docx"].map((file) => (
                <article key={file} className="gov-evidence-card">
                  <div className="gov-evidence-card__thumb" />
                  <div className="gov-evidence-card__name">{file}</div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </ProtectedAppShell>
  );
}
