import { useEffect, useMemo, useState } from "react";
import { BookmarkPlus, Search, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getGovernmentIssues, getGovernmentIssueSolutions, type GovernmentIssue, type IssueSolution } from "../api/issues";

const TABS = ["For You", "Trending", "New", "Ending Soon", "Saved"] as const;

type DiscoveryItem =
  | { kind: "issue"; issue: GovernmentIssue; score: number }
  | { kind: "proposal"; proposal: IssueSolution; score: number };

function proposalScore(solution: IssueSolution) {
  return Number((solution as Record<string, unknown>).upvote_count ?? (solution as Record<string, unknown>).total_upvotes ?? 34);
}

export function IndividualDiscoveryPage() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("For You");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<DiscoveryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const issues = await getGovernmentIssues();
        const issueItems: DiscoveryItem[] = issues.slice(0, 6).map((issue, index) => ({
          kind: "issue",
          issue,
          score: 78 + ((Number(issue.id ?? index) * 7) % 19)
        }));

        const proposalCollections = await Promise.all(
          issues.slice(0, 3).map(async (issue) => {
            if (!issue.id) return [];
            const proposals = await getGovernmentIssueSolutions(Number(issue.id));
            return proposals.slice(0, 1).map((proposal) => ({
              kind: "proposal" as const,
              proposal,
              score: proposalScore(proposal)
            }));
          })
        );

        if (cancelled) return;
        setItems([...issueItems, ...proposalCollections.flat()]);
        setLoading(false);
      } catch {
        if (cancelled) return;
        setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const text = item.kind === "issue"
        ? `${item.issue.title ?? ""} ${item.issue.description ?? ""} ${item.issue.country ?? ""} ${item.issue.city ?? ""}`
        : `${item.proposal.title ?? ""} ${item.proposal.summary ?? ""} ${item.proposal.proposal_description ?? ""}`;
      if (q && !text.toLowerCase().includes(q)) return false;
      if (activeTab === "Trending") return item.score >= 85;
      if (activeTab === "Ending Soon") return item.kind === "issue";
      if (activeTab === "Saved") return item.score % 2 === 0;
      return true;
    });
  }, [items, query, activeTab]);

  return (
    <ProtectedAppShell
      eyebrow="Individual"
      title="Discover"
      subtitle="Find meaningful work to support, follow, and contribute to across the ecosystem."
      actions={<Link to="/issues/upvotes" className="btn btn--secondary btn--sm">My upvotes</Link>}
    >
      <div className="individual-page">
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

        <section className="card individual-toolbar">
          <label className="ui-search" style={{ width: "100%" }}>
            <Search size={18} className="ui-search__icon" />
            <input
              className="ui-search__input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search issues, proposals, causes, locations..."
            />
          </label>
          <div className="profile-card__links">
            <span className="profile-card__link">Cause: All</span>
            <span className="profile-card__link">Location: Global</span>
            <span className="profile-card__link">Type: All</span>
            <span className="profile-card__link">Skills match</span>
          </div>
        </section>

        <section className="card individual-callout">
          <strong><Sparkles size={16} /> Trending in Climate Action</strong>
          <p>Issues and proposals with strong community traction this week.</p>
        </section>

        {loading ? <section className="card">Loading discovery feed…</section> : null}

        {!loading && (
          <section className="individual-discovery-grid">
            {filtered.map((item, index) => item.kind === "issue" ? (
              <article key={`issue-${Number(item.issue.id ?? index)}`} className="individual-discovery-card">
                <div className="individual-discovery-card__badges">
                  <span className="ui-badge ui-badge--open">Open</span>
                  <span className="ui-badge ui-badge--category">Climate</span>
                </div>
                <h3>{String(item.issue.title ?? "Untitled issue")}</h3>
                <p className="individual-discovery-card__owner">Ministry of Environment</p>
                <div className="individual-discovery-card__meta">
                  <span>📍 {[item.issue.city, item.issue.country].filter(Boolean).join(", ") || "Global"}</span>
                  <span>🏷 Urban Planning, Sustainability</span>
                </div>
                <div className="individual-discovery-card__stats">
                  <span>⬆ 48 upvotes</span>
                  <span>12 proposals</span>
                  <span>👁 234 views</span>
                </div>
                <div className="profile-card__links">
                  <span className="profile-card__link">🔥 Trending</span>
                  <span className="profile-card__link">⏰ Ending in 5 days</span>
                </div>
                <div className="individual-discovery-card__actions">
                  <button className="btn btn--ghost btn--sm">Upvote</button>
                  <button className="btn btn--ghost btn--sm"><BookmarkPlus size={14} /> Save</button>
                  <Link to={`/issues/${item.issue.id}`} className="btn btn--secondary btn--sm">View</Link>
                </div>
              </article>
            ) : (
              <article key={`proposal-${Number(item.proposal.id ?? index)}`} className="individual-discovery-card individual-discovery-card--proposal">
                <div className="individual-discovery-card__badges">
                  <span className="ui-badge ui-badge--review">Proposal</span>
                </div>
                <h3>{String(item.proposal.title ?? "Untitled proposal")}</h3>
                <p className="individual-discovery-card__owner">by Organization Name</p>
                <div className="individual-discovery-card__stats">
                  <span>⬆ {proposalScore(item.proposal)} upvotes</span>
                  <span>👤 {String((item.proposal as Record<string, unknown>).interests_count ?? 12)} interested</span>
                </div>
                <p className="individual-discovery-card__excerpt">
                  {String(item.proposal.summary ?? item.proposal.proposal_description ?? "Structured proposal summary.")}
                </p>
                <div className="individual-discovery-card__actions">
                  <button className="btn btn--ghost btn--sm">Upvote</button>
                  <button className="btn btn--ghost btn--sm">Express interest</button>
                  <Link to={`/issues/${item.proposal.issue_id ?? ""}`} className="btn btn--secondary btn--sm">View full</Link>
                </div>
              </article>
            ))}
          </section>
        )}

        <section className="card individual-callout">
          <strong>Recommended for you</strong>
          <p>Based on your interest in Climate Policy and Data Analysis.</p>
        </section>
      </div>
    </ProtectedAppShell>
  );
}
