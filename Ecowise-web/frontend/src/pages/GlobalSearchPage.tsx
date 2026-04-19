import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { searchEcowise, type SearchResults, type SearchResultItem } from "../api/search";

const TABS = ["Issues", "Proposals", "Organizations", "People", "Projects"] as const;
const RECENT_KEY = "ecowise:recent-searches";

function emptyResults(): SearchResults {
  return { issues: [], proposals: [], organizations: [], people: [], projects: [] };
}

function tabResults(tab: (typeof TABS)[number], results: SearchResults): SearchResultItem[] {
  if (tab === "Issues") return results.issues;
  if (tab === "Proposals") return results.proposals;
  if (tab === "Organizations") return results.organizations;
  if (tab === "People") return results.people;
  return results.projects;
}

export function GlobalSearchPage() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Issues");
  const [results, setResults] = useState<SearchResults>(emptyResults);
  const [recent, setRecent] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(RECENT_KEY);
      if (!stored) return;
      const parsed = JSON.parse(stored) as string[];
      setRecent(Array.isArray(parsed) ? parsed.slice(0, 5) : []);
    } catch {
      setRecent([]);
    }
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(emptyResults());
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setLoading(true);
      setError("");
      searchEcowise(trimmed, 5, controller.signal)
        .then((data) => {
          setResults(data);
          setRecent((current) => {
            const next = [trimmed, ...current.filter((item) => item !== trimmed)].slice(0, 5);
            window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
            return next;
          });
        })
        .catch((err: Error) => {
          setError(err.message || "Search failed");
          setResults(emptyResults());
        })
        .finally(() => setLoading(false));
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [query]);

  const filteredResults = useMemo(() => {
    return TABS.reduce<Record<string, SearchResultItem[]>>((acc, tab) => {
      acc[tab] = tabResults(tab, results);
      return acc;
    }, {});
  }, [results]);

  const totalResults = useMemo(
    () => results.issues.length + results.proposals.length + results.organizations.length + results.people.length + results.projects.length,
    [results]
  );

  function resultHref(item: SearchResultItem): string {
    const t = item.entity_type.toLowerCase();
    if (t === "government_issue" || t === "issue") return `/issues/${item.id}`;
    if (t === "issue_solution" || t === "proposal") return `/issues/upvotes`;
    if (t === "project") return `/projects/${item.id}`;
    return `/intelligence/entities/${item.entity_type}-${item.id}`;
  }

  return (
    <ProtectedAppShell eyebrow="Workspace" title="Search Ecowise" subtitle="Search across issues, proposals, organizations, people, and projects.">
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <label className="ui-search" style={{ width: "100%" }}>
          <Search size={20} className="ui-search__icon" />
          <input
            className="ui-search__input"
            style={{ height: 56, fontSize: 18 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search issues, proposals, organizations..."
          />
        </label>

        <div className="notif-filter-row">
          {TABS.map((tab) => (
            <button
              key={tab}
              className={`btn ${activeTab === tab ? "btn--primary" : "btn--ghost"} btn--sm`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <section className="card" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="dashboard__section-header">
            <div>
              <div className="dashboard__section-eyebrow">Results</div>
              <h3 className="dashboard__section-title">
                {query.trim() ? `Results for "${query}"` : "Start typing to search"}
              </h3>
            </div>
          </div>

          {!query.trim() ? (
            <div style={{ padding: "8px 0", opacity: 0.7 }}>Use the search bar to find issues, proposals, organizations, people, and projects.</div>
          ) : loading ? (
            <div style={{ padding: "24px", textAlign: "center", opacity: 0.6 }}>Searching...</div>
          ) : error ? (
            <div style={{ padding: "24px", textAlign: "center", color: "#b42318" }}>{error}</div>
          ) : totalResults === 0 ? (
            <div style={{ padding: "24px", textAlign: "center", opacity: 0.6 }}>No results found.</div>
          ) : (
            TABS.map((tab) => (
              <div key={tab} style={{ opacity: activeTab === tab ? 1 : 0.55 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <strong>{tab.toUpperCase()} ({filteredResults[tab].length})</strong>
                  <button className="btn btn--ghost btn--sm" onClick={() => setActiveTab(tab)}>View all</button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {filteredResults[tab].slice(0, activeTab === tab ? 5 : 2).map((item) => (
                    <Link
                      key={`${tab}-${item.id}`}
                      to={resultHref(item)}
                      style={{ color: "inherit", textDecoration: "none" }}
                    >
                      <article className="stat-card" style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 64 }}>
                        <div className="profile-card__avatar" style={{ width: 40, height: 40, marginBottom: 0, fontSize: 14 }}>{item.title.charAt(0)}</div>
                        <div>
                          <div className="stat-card__value" style={{ fontSize: 16 }}>{item.title}</div>
                          <div className="stat-card__text">{item.subtitle || item.meta || "Search result"}</div>
                        </div>
                      </article>
                    </Link>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>

        <section className="card">
          <div className="dashboard__section-header">
            <div>
              <div className="dashboard__section-eyebrow">Recent</div>
              <h3 className="dashboard__section-title">Recent searches</h3>
            </div>
          </div>
          <div className="profile-card__links">
            {recent.length === 0 ? (
              <span className="profile-card__link">No recent searches yet</span>
            ) : (
              recent.map((item) => (
                <button key={item} type="button" className="profile-card__link" onClick={() => setQuery(item)}>
                  {item}
                </button>
              ))
            )}
          </div>
        </section>
      </div>
    </ProtectedAppShell>
  );
}
