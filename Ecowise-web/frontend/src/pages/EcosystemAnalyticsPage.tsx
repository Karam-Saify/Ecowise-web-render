import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getAnalyticsOverview, getAnalyticsEntities, type AnalyticsData } from "../api/analytics";

const INSIGHTS = [
  "Climate-related issues have 2.3x more proposals on average.",
  "Organizations with complete profiles get 45% more matches.",
  "Projects with more than five contributors show higher completion rates."
] as const;

function getNum(data: AnalyticsData | null, ...keys: string[]): number | null {
  if (!data) return null;
  for (const key of keys) {
    const val = data[key];
    if (typeof val === "number") return val;
  }
  return null;
}

export function EcosystemAnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsData | null>(null);
  const [entities, setEntities] = useState<AnalyticsData | null>(null);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getAnalyticsOverview(controller.signal).then(setOverview).catch(() => {});
    getAnalyticsEntities(controller.signal).then(setEntities).catch(() => {});
    return () => controller.abort();
  }, []);

  const totalEntities = getNum(entities, "total_entities", "total") ?? 1735;
  const govCount = getNum(entities, "government_count", "governments") ?? 45;
  const orgCount = getNum(entities, "organization_count", "organizations") ?? 234;
  const indCount = getNum(entities, "individual_count", "individuals") ?? 1456;

  const tabs = ["Overview", "Network Graph", "Trends", "Entities", "Geography"];

  return (
    <ProtectedAppShell
      eyebrow="Projects & intelligence"
      title="Ecosystem analytics"
      subtitle="Understand the broader coordination landscape across platform activity, entities, geography, and relationships."
      actions={<Link to="/intelligence/matching" className="btn btn--secondary btn--sm">Open matching</Link>}
    >
      <div className="projects-page">
        <div className="notif-filter-row">
          {tabs.map((tab, index) => (
            <button
              key={tab}
              className={`btn ${activeTab === index ? "btn--primary" : "btn--ghost"} btn--sm`}
              onClick={() => setActiveTab(index)}
            >
              {tab}
            </button>
          ))}
          <button className="btn btn--ghost btn--sm">Last 30 days</button>
          <button className="btn btn--ghost btn--sm">Global</button>
        </div>

        <div className="dashboard__workflow-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Platform activity</div>
              <div className="analytics-placeholder">
                <div className="analytics-placeholder__bars">
                  {[50, 70, 62, 88, 76, 92].map((height, index) => (
                    <span key={index} style={{ height }} />
                  ))}
                </div>
                {overview && typeof overview.activity_change === "number"
                  ? <p>+{overview.activity_change}% vs last month</p>
                  : <p>+24% vs last month</p>
                }
              </div>
            </div>
          </section>

          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Entity distribution</div>
              <div className="gov-report-donut">
                <div className="ui-donut">
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <circle cx="60" cy="60" r="42" className="ui-donut__track" />
                    <circle cx="60" cy="60" r="42" className="ui-donut__value" strokeDasharray="210 264" />
                  </svg>
                  <div className="ui-donut__center">
                    <strong>{totalEntities.toLocaleString()}</strong>
                    <span>entities</span>
                  </div>
                </div>
                <div className="gov-report-legend">
                  <div className="gov-report-legend__item"><span>Governments</span><strong>{govCount}</strong></div>
                  <div className="gov-report-legend__item"><span>Organizations</span><strong>{orgCount}</strong></div>
                  <div className="gov-report-legend__item"><span>Individuals</span><strong>{indCount.toLocaleString()}</strong></div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="dashboard__workflow-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Top categories</div>
              <div className="project-factor-list">
                {[
                  ["Climate", getNum(overview, "climate_pct") ?? 45],
                  ["Infrastructure", getNum(overview, "infrastructure_pct") ?? 28],
                  ["Social", getNum(overview, "social_pct") ?? 15],
                  ["Economic", getNum(overview, "economic_pct") ?? 12]
                ].map(([label, score]) => (
                  <article key={String(label)} className="project-factor-row">
                    <div className="project-factor-row__head">
                      <strong>{String(label)}</strong>
                      <span>{String(score)}%</span>
                    </div>
                    <div className="ui-progress"><span className="ui-progress__fill" style={{ width: `${String(score)}%` }} /></div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Geographic spread</div>
              <div className="org-footprint">
                <div className="org-footprint__map">Map</div>
                <div className="org-side-list">
                  <p>Europe (45%)</p>
                  <p>North America (30%)</p>
                  <p>Asia Pacific (15%)</p>
                  <p>Other (10%)</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="settings-panel">
          <div className="settings-panel__section">
            <div className="dashboard__section-title">Key insights</div>
            <div className="org-side-list">
              {INSIGHTS.map((item) => <p key={item}>• {item}</p>)}
            </div>
          </div>
        </section>
      </div>
    </ProtectedAppShell>
  );
}
