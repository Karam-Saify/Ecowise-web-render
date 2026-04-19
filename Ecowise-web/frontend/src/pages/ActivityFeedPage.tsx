import { useEffect, useState } from "react";
import { CalendarRange, CheckCircle2, FileText, Sparkles } from "lucide-react";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getActivity, type ActivityItem } from "../api/activity";

const FILTERS = ["Issues", "Proposals", "Projects", "All"] as const;

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  } catch {
    return "";
  }
}

function activityIcon(category: ActivityItem["category"]) {
  if (category === "issue") return FileText;
  if (category === "proposal") return Sparkles;
  return CheckCircle2;
}

function activityTone(category: ActivityItem["category"]) {
  if (category === "proposal") return "amber";
  return "teal";
}

export function ActivityFeedPage() {
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>("All");
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    getActivity(20, controller.signal)
      .then((data) => setItems(data))
      .catch((err: Error) => setError(err.message || "Failed to load activity"))
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const filtered = items.filter((item) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Issues") return item.category === "issue";
    if (activeFilter === "Proposals") return item.category === "proposal";
    if (activeFilter === "Projects") return item.category === "project";
    return true;
  });

  return (
    <ProtectedAppShell
      eyebrow="Workspace"
      title="Activity feed"
      subtitle="A chronological record of issue, proposal, and project changes."
      actions={<button className="btn btn--secondary btn--sm"><CalendarRange size={14} /> Date range</button>}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="notif-filter-row">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              className={`btn ${item === activeFilter ? "btn--primary" : "btn--ghost"} btn--sm`}
              onClick={() => setActiveFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <section className="card">
          {loading ? (
            <div style={{ padding: "24px", textAlign: "center", opacity: 0.6 }}>Loading activity...</div>
          ) : error ? (
            <div style={{ padding: "24px", textAlign: "center", color: "#b42318" }}>{error}</div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: "24px", textAlign: "center", opacity: 0.6 }}>No activity yet.</div>
          ) : (
            filtered.map((item) => {
              const Icon = activityIcon(item.category);
              return (
                <article key={`${item.id}-${item.created_on}`} className="activity-item">
                  <div className="activity-item__line">
                    <div className={`activity-item__node activity-item__node--${activityTone(item.category)}`}>
                      <Icon size={16} />
                    </div>
                  </div>
                  <div className="activity-item__body">
                    <div className="activity-item__text">{item.text}</div>
                    <div className="activity-item__meta">{formatTime(item.created_on)}</div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>
    </ProtectedAppShell>
  );
}
