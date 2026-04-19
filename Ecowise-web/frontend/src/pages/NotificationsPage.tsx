import { useEffect, useState } from "react";
import { Bell, Info, MessageCircleMore } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getNotifications, type ConversationNotification } from "../api/notifications";

const FILTERS = ["All", "Direct", "Project"] as const;

function notifIcon(type: string) {
  if (type === "DIRECT") return <MessageCircleMore size={18} />;
  if (type === "PROJECT") return <Info size={18} />;
  return <Bell size={18} />;
}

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

export function NotificationsPage() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>("All");
  const [conversations, setConversations] = useState<ConversationNotification[]>([]);
  const [readIds, setReadIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    getNotifications(controller.signal)
      .then((data) => { setConversations(data.conversations); setLoading(false); })
      .catch(() => { setLoading(false); });
    return () => controller.abort();
  }, []);

  const filtered = conversations.filter((c) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Direct") return c.conversation_type === "DIRECT";
    if (activeFilter === "Project") return c.conversation_type === "PROJECT";
    return true;
  });

  const unreadCount = filtered.filter((c) => !readIds.has(c.id)).length;

  function markAllRead() {
    setReadIds(new Set(conversations.map((c) => c.id)));
  }

  return (
    <ProtectedAppShell
      eyebrow="Workspace"
      title="Notifications"
      subtitle="Manage platform activity, alerts, and items that need attention."
      actions={
        <button
          className="btn btn--secondary btn--sm"
          onClick={markAllRead}
          disabled={unreadCount === 0}
        >
          Mark all read{unreadCount > 0 ? ` (${unreadCount})` : ""}
        </button>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="notif-filter-row">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`btn ${activeFilter === filter ? "btn--primary" : "btn--ghost"} btn--sm`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <section className="card">
          <div className="notif-list">
            {loading ? (
              <div style={{ padding: "24px", textAlign: "center", opacity: 0.5 }}>Loading…</div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: "24px", textAlign: "center", opacity: 0.5 }}>No notifications</div>
            ) : (
              filtered.map((item) => (
                <article
                  key={item.id}
                  className="notif-item"
                  onClick={() => {
                    setReadIds((prev) => new Set([...prev, item.id]));
                    navigate(`/messaging?conversationId=${item.id}`);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <span className={`notif-item__dot${readIds.has(item.id) ? " notif-item__dot--read" : " notif-item__dot--unread"}`} />
                  <div className="notif-item__icon">{notifIcon(item.conversation_type)}</div>
                  <div className="notif-item__body">
                    <div className="notif-item__title">{item.title || `Conversation #${item.id}`}</div>
                    <div className="notif-item__text">
                      {item.conversation_type === "DIRECT" ? "Direct message" : "Project conversation"}
                    </div>
                  </div>
                  <div style={{ display: "grid", gap: 6, justifyItems: "end" }}>
                    <span className="notif-item__time">{formatTime(item.updated_on)}</span>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

      </div>
    </ProtectedAppShell>
  );
}
