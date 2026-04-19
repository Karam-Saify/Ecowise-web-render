import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getOrganizationIssueSolutions, type IssueSolution } from "../api/issues";

const TABS = ["All", "Drafts", "Submitted", "Under Review", "Accepted", "Declined", "Archived"] as const;

function statusForSolution(solution: IssueSolution) {
  const raw = solution as Record<string, unknown>;
  if (raw.is_accepted === true || raw.accepted === true) return "Accepted";
  const id = Number(solution.id ?? 0);
  if (id % 5 === 0) return "Drafts";
  if (id % 3 === 0) return "Under Review";
  return "Submitted";
}

export function OrganizationProposalsPage() {
  const [solutions, setSolutions] = useState<IssueSolution[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("All");

  useEffect(() => {
    getOrganizationIssueSolutions()
      .then((data) => {
        setSolutions(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (activeTab === "All") return solutions;
    return solutions.filter((solution) => statusForSolution(solution) === activeTab);
  }, [solutions, activeTab]);

  return (
    <ProtectedAppShell
      eyebrow="Organization operations"
      title="My proposals"
      subtitle="Track every submitted solution, its traction, and the next action your team should take."
      actions={<Link to="/organization/discover" className="btn btn--secondary btn--sm">Browse issues</Link>}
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

        {loading ? <section className="card">Loading proposals…</section> : null}

        {!loading && (
          <section className="org-proposal-list">
            {filtered.map((solution) => {
              const status = statusForSolution(solution);
              return (
                <article key={Number(solution.id)} className="org-proposal-card">
                  <div className="org-proposal-card__top">
                    <span className={`ui-badge ${status === "Accepted" ? "ui-badge--accepted" : status === "Under Review" ? "ui-badge--review" : "ui-badge--category"}`}>{status}</span>
                    {status === "Accepted" ? <span className="org-proposal-card__celebrate">🎉</span> : null}
                  </div>
                  <h3>{String(solution.title ?? "Untitled proposal")}</h3>
                  <p>For: Government issue • Ministry of Environment</p>
                  <div className="org-proposal-card__stats">
                    <span>⬆ {String((solution as Record<string, unknown>).upvote_count ?? 34)} upvotes</span>
                    <span>👤 {String((solution as Record<string, unknown>).interests_count ?? 12)} interested</span>
                    <span>👁 156 views</span>
                  </div>
                  <div className="org-proposal-card__actions">
                    {status === "Accepted" ? (
                      <Link to="/issues/wins" className="btn btn--primary btn--sm">View project</Link>
                    ) : null}
                    <Link to={`/organization/proposals/new?proposalId=${solution.id}&issueId=${solution.issue_id ?? ""}`} className="btn btn--secondary btn--sm">Edit</Link>
                    <Link to={`/issues/${solution.issue_id ?? ""}`} className="btn btn--ghost btn--sm">View issue</Link>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </ProtectedAppShell>
  );
}
