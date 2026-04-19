import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { useAuth } from "../auth/AuthContext";
import { getPrimaryRoleLabel, getRoleFlags } from "../lib/roles";
import { isPreviewMode } from "../lib/session";
import { PreviewDashboardPage } from "./PreviewWorkspacePages";
import { getDashboardStats, type DashboardStat } from "../api/dashboard";

type Stat = { value: string; label: string; text: string };
type LiveStat = DashboardStat;
type PanelItem = { title: string; meta: string; cta: string; to: string };

function buildDashboardModel(roleLabel: string, roles: ReturnType<typeof getRoleFlags>) {
  if (roles.government) {
    return {
      greeting: `Good morning, ${roleLabel}`,
      intro: "Here's what's happening in your ecosystem.",
      action: { label: "+ New Issue", to: "/issues" },
      stats: [
        { value: "—", label: "Issues Posted", text: "Total issues your government has published." },
        { value: "—", label: "Issues Solved", text: "Issues that received and accepted a proposal." },
        { value: "—", label: "Pending Proposals", text: "Proposals awaiting review across your active issues." },
        { value: "—", label: "Community Upvotes", text: "Momentum signals across your current issue portfolio." }
      ],
      leftTitle: "Issues needing attention",
      leftItems: [
        { title: "Urban greening initiative", meta: "Critical · 12 proposals", cta: "Open issue", to: "/issues" },
        { title: "Waste management program", meta: "High · 8 proposals", cta: "Review proposals", to: "/issues" },
        { title: "Coastal protection", meta: "Medium · 5 proposals", cta: "View details", to: "/issues" }
      ],
      rightTitle: "Recent proposals",
      rightItems: [
        { title: "GreenTech Solutions", meta: "Submitted 2 hours ago", cta: "Review", to: "/issues" },
        { title: "Urban Resilience Lab", meta: "Submitted today", cta: "Compare", to: "/issues" },
        { title: "Public Impact Studio", meta: "New traction", cta: "Inspect", to: "/issues" }
      ],
      quickActions: [
        { label: "Create Issue", to: "/issues/new" },
        { label: "Review Proposals", to: "/issues" },
        { label: "View Reports", to: "/government/reports" },
        { label: "Team Management", to: "/settings" }
      ]
    };
  }

  if (roles.organization) {
    return {
      greeting: "Welcome back, organization team",
      intro: "Your workspace keeps matching, proposals, and accepted work in one place.",
      action: { label: "Browse Issues", to: "/organization/discover" },
      stats: [
        { value: "—", label: "Proposals Submitted", text: "Total proposals your organization has submitted." },
        { value: "—", label: "Accepted Proposals", text: "Wins already carrying forward into delivery." },
        { value: "—", label: "Upvotes Received", text: "Community support signals on your proposals." },
        { value: "—", label: "Contributor Interests", text: "Individuals who expressed interest in your work." }
      ],
      leftTitle: "Recommended issues",
      leftItems: [
        { title: "Cooling vulnerable districts", meta: "85% match", cta: "Open issue", to: "/organization/discover" },
        { title: "Solar district pilot", meta: "72% match", cta: "See fit", to: "/organization/discover" },
        { title: "Community waste systems", meta: "68% match", cta: "Inspect", to: "/organization/discover" }
      ],
      rightTitle: "Your proposals",
      rightItems: [
        { title: "Urban cooling package", meta: "In review", cta: "Manage", to: "/organization/proposals" },
        { title: "Renewable grid acceleration", meta: "Accepted", cta: "Open win", to: "/issues/wins" },
        { title: "Water resilience submission", meta: "Draft", cta: "Continue", to: "/organization/proposals" }
      ],
      quickActions: [
        { label: "Browse Issues", to: "/organization/discover" },
        { label: "Create Proposal", to: "/organization/proposals/new" },
        { label: "View Wins", to: "/issues/wins" },
        { label: "Update Profile", to: "/organization/profile" }
      ]
    };
  }

  return {
    greeting: "Hi there, ready to make an impact?",
    intro: "Track your support, contribution, and the work most relevant to your skills.",
    action: { label: "Explore Issues", to: "/individual/discover" },
    stats: [
      { value: "—", label: "Solutions Upvoted", text: "Strong proposals you already signaled support for." },
      { value: "—", label: "Contribution Interests", text: "Places where you already offered to contribute." },
      { value: "—", label: "Issues Engaged", text: "Distinct issues you have upvoted or expressed interest in." },
      { value: "—", label: "Accepted Solutions Supported", text: "Your support on proposals that went on to be accepted." }
    ],
    leftTitle: "Trending in your areas",
    leftItems: [
      { title: "Climate adaptation cluster", meta: "High traction", cta: "Open issue", to: "/individual/discover" },
      { title: "Urban mobility transition", meta: "Urgent", cta: "Inspect", to: "/individual/discover" },
      { title: "Community solar support", meta: "Popular proposal", cta: "View proposal", to: "/individual/discover" }
    ],
    rightTitle: "Your activity",
    rightItems: [
      { title: "Upvoted Proposal X", meta: "2 hours ago", cta: "View", to: "/issues/upvotes" },
      { title: "Viewed Issue Y", meta: "Yesterday", cta: "Re-open", to: "/individual/discover" },
      { title: "Expressed interest in Z", meta: "This week", cta: "Review", to: "/issues/contributing" }
    ],
    quickActions: [
      { label: "Explore More", to: "/individual/discover" },
      { label: "View Upvotes", to: "/issues/upvotes" },
      { label: "Contributing", to: "/issues/contributing" },
      { label: "Update Profile", to: "/individual/profile" }
    ]
  };
}

function SummaryGrid({ stats, liveStats }: { stats: Stat[]; liveStats: LiveStat[] | null }) {
  const merged = stats.map((card) => {
    const live = liveStats?.find((s) => s.label === card.label);
    const value = live !== undefined ? String(live.value) : card.value;
    return { ...card, value };
  });
  return (
    <section className="stat-band" aria-label="Summary statistics">
      {merged.map((card) => (
        <article key={card.label} className="stat-card">
          <span className="stat-card__label">{card.label}</span>
          <strong className="stat-card__value">{card.value}</strong>
          <p className="stat-card__text">{card.text}</p>
        </article>
      ))}
    </section>
  );
}

function PanelList({ title, items }: { title: string; items: PanelItem[] }) {
  const navigate = useNavigate();
  return (
    <section className="settings-panel">
      <div className="settings-panel__section">
        <h2 className="dashboard__section-title">{title}</h2>
        <div style={{ display: "grid", gap: 12, marginTop: 18 }}>
          {items.map((item) => (
            <article key={item.title} className="dashboard__workflow-card">
              <h3 className="dashboard__workflow-card-title">{item.title}</h3>
              <p className="dashboard__workflow-card-text">{item.meta}</p>
              <button
                type="button"
                className="dashboard__workflow-card-link"
                onClick={() => navigate(item.to)}
              >
                {item.cta}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DashboardPage() {
  if (isPreviewMode()) return <PreviewDashboardPage />;

  const { user } = useAuth();
  const roles = getRoleFlags(user.roles);
  const roleLabel = getPrimaryRoleLabel(roles);
  const model = buildDashboardModel(roleLabel, roles);

  const [liveStats, setLiveStats] = useState<LiveStat[] | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    getDashboardStats(controller.signal)
      .then((data) => setLiveStats(data.stats))
      .catch(() => { /* keep static fallback on error */ });
    return () => controller.abort();
  }, []);

  return (
    <ProtectedAppShell
      eyebrow="Workspace home"
      title="Dashboard"
      subtitle="Role-aware overview of what matters most right now."
      actions={<Link to={model.action.to} className="btn btn--primary btn--sm">{model.action.label}</Link>}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <section className="dashboard__hero" aria-label="Welcome">
          <div>
            <div className="dashboard__hero-role">{roleLabel} workspace</div>
            <h2 className="dashboard__hero-title">{model.greeting}</h2>
            <p className="dashboard__hero-subtitle">{model.intro}</p>
          </div>
        </section>

        <SummaryGrid stats={model.stats} liveStats={liveStats} />

        <section
          className="dashboard__workflow-grid"
          style={{ gridTemplateColumns: "1fr 1fr" }}
          aria-label="Work panels"
        >
          <PanelList title={model.leftTitle} items={model.leftItems} />
          <PanelList title={model.rightTitle} items={model.rightItems} />
        </section>

        <section className="settings-panel" aria-label="Quick actions">
          <div className="settings-panel__section">
            <h2 className="dashboard__section-title">Quick actions</h2>
            <nav className="profile-card__links" style={{ marginTop: 18 }} aria-label="Quick action links">
              {model.quickActions.map((item) => (
                <Link key={item.label} to={item.to} className="profile-card__link">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </section>
      </div>
    </ProtectedAppShell>
  );
}
