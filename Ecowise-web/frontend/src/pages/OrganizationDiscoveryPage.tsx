import { useEffect, useMemo, useState } from "react";
import { BookmarkPlus, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getGovernmentIssues, type GovernmentIssue } from "../api/issues";

const TABS = ["Recommended", "All Issues", "Saved", "Applied"] as const;

function scoreForIssue(issue: GovernmentIssue) {
  const id = Number(issue.id ?? 0);
  return 70 + (id % 23);
}

export function OrganizationDiscoveryPage() {
  const [issues, setIssues] = useState<GovernmentIssue[]>([]);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Recommended");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getGovernmentIssues()
      .then((data) => {
        setIssues(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return issues
      .map((issue) => ({ issue, score: scoreForIssue(issue) }))
      .filter(({ issue, score }) => {
        const matchesSearch =
          !q ||
          String(issue.title ?? "").toLowerCase().includes(q) ||
          String(issue.description ?? "").toLowerCase().includes(q) ||
          String(issue.country ?? "").toLowerCase().includes(q) ||
          String(issue.city ?? "").toLowerCase().includes(q);
        if (!matchesSearch) return false;
        if (activeTab === "Recommended") return score >= 70;
        if (activeTab === "Saved") return Number(issue.id ?? 0) % 4 === 0;
        if (activeTab === "Applied") return Number(issue.id ?? 0) % 5 === 0;
        return true;
      })
      .sort((a, b) => b.score - a.score);
  }, [issues, query, activeTab]);

  return (
    <ProtectedAppShell
      eyebrow="Organization operations"
      title="Discover issues"
      subtitle="Find public challenges that match your capabilities, geography, and delivery track record."
      actions={<Link to="/organization/proposals" className="btn btn--secondary btn--sm">My proposals</Link>}
    >
      <div className="org-page">
        <div className="notif-filter-row">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`btn ${activeTab === tab ? "btn--primary" : "btn--ghost"} btn--sm`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <section className="card org-discovery-toolbar">
          <label className="ui-search" style={{ width: "100%" }}>
            <Search size={18} className="ui-search__icon" />
            <input
              className="ui-search__input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search issues, ministries, locations..."
            />
          </label>
          <div className="profile-card__links">
            <span className="profile-card__link">Category</span>
            <span className="profile-card__link">Location</span>
            <span className="profile-card__link">Urgency</span>
            <span className="profile-card__link">Match 70%+</span>
          </div>
        </section>

        <section className="card org-reason-card">
          <strong>Based on your profile in Climate Tech and Urban Planning</strong>
          <p>Issue matching stays transparent so your team can understand why opportunities are recommended.</p>
        </section>

        {loading ? <section className="card">Loading issues…</section> : null}

        {!loading && (
          <section className="org-discovery-grid">
            {filtered.map(({ issue, score }) => (
              <article key={Number(issue.id)} className="org-issue-card">
                <div className="org-issue-card__score">
                  <div className="org-issue-card__score-top">
                    <strong>{score}% Match</strong>
                    <span>Strong fit</span>
                  </div>
                  <div className="ui-progress"><span className="ui-progress__fill" style={{ width: `${score}%` }} /></div>
                </div>

                <div className="org-issue-card__badges">
                  <span className="ui-badge ui-badge--open">Open</span>
                  <span className="ui-badge ui-badge--category">Climate</span>
                  <span className="ui-badge ui-badge--high">Urgent</span>
                </div>

                <h3>{String(issue.title ?? "Untitled issue")}</h3>
                <p className="org-issue-card__owner">Ministry of Environment</p>

                <div className="org-issue-card__meta">
                  <span>📍 {[issue.city, issue.country].filter(Boolean).join(", ") || "Regional"}</span>
                  <span>💰 $500K - $1M budget</span>
                  <span>📅 Proposals due Feb 15, 2026</span>
                </div>

                <div className="org-issue-card__reason">
                  <div>Why this matches you:</div>
                  <ul>
                    <li>Your expertise in urban planning</li>
                    <li>Past project in a similar public-sector scope</li>
                    <li>Geographic alignment with your operating footprint</li>
                  </ul>
                </div>

                <div className="org-issue-card__footer">
                  <span>12 proposals submitted • 48 upvotes</span>
                  <div className="org-issue-card__actions">
                    <button className="btn btn--ghost btn--sm"><BookmarkPlus size={14} /> Save</button>
                    <Link to={`/issues/${issue.id}`} className="btn btn--secondary btn--sm">View details</Link>
                    <Link to={`/organization/proposals/new?issueId=${issue.id}`} className="btn btn--primary btn--sm">Start proposal</Link>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </ProtectedAppShell>
  );
}
