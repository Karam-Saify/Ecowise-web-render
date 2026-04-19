import { type FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MessageCircle, Send } from "lucide-react";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { useAuth } from "../auth/AuthContext";
import {
  getConversationsByProject,
  getMessages,
  sendMessage,
  type Conversation,
  type Message
} from "../api/messaging";
import { getNotifications } from "../api/notifications";

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return d.toLocaleDateString();
  } catch {
    return "";
  }
}

function ConversationListItem({
  conv,
  active,
  onClick
}: {
  conv: Conversation;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`messaging-thread-item${active ? " messaging-thread-item--active" : ""}`}
      onClick={onClick}
    >
      <div className="messaging-thread-item__icon">
        <MessageCircle size={15} />
      </div>
      <div className="messaging-thread-item__body">
        <div className="messaging-thread-item__title">{conv.title || `Conversation #${conv.id}`}</div>
        <div className="messaging-thread-item__meta">
          {conv.conversation_type === "DIRECT" ? "Direct" : "Project"} · {formatTime(conv.updated_on)}
        </div>
      </div>
    </button>
  );
}

function MessageBubble({ msg, isMine }: { msg: Message; isMine: boolean }) {
  return (
    <div className={`message-bubble-row${isMine ? " message-bubble-row--mine" : ""}`}>
      <div className={`message-bubble${isMine ? " message-bubble--mine" : " message-bubble--theirs"}`}>
        <p className="message-bubble__body">{msg.body}</p>
        <span className="message-bubble__time">{formatTime(msg.created_on)}</span>
      </div>
    </div>
  );
}

export function MessagingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const myUserId = user.user_id ? Number(user.user_id) : null;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [convsLoading, setConvsLoading] = useState(true);

  const selectedId = searchParams.get("conversationId")
    ? Number(searchParams.get("conversationId"))
    : null;

  const selectedConv = conversations.find((c) => c.id === selectedId) ?? null;

  const [messages, setMessages] = useState<Message[]>([]);
  const [msgsLoading, setMsgsLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    setConvsLoading(true);
    getNotifications(controller.signal)
      .then((data) => {
        const convs: Conversation[] = data.conversations.map((c) => ({
          id: c.id,
          project_id: c.project_id,
          conversation_type: c.conversation_type,
          title: c.title,
          status_id: c.status_id,
          created_by: c.created_by,
          created_on: c.created_on,
          updated_on: c.updated_on
        }));
        setConversations(convs);
        if (!selectedId && convs.length > 0) {
          setSearchParams({ conversationId: String(convs[0].id) }, { replace: true });
        }
        setConvsLoading(false);
      })
      .catch(() => setConvsLoading(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedId) { setMessages([]); return; }
    const controller = new AbortController();
    setMsgsLoading(true);
    setSendError(null);
    getMessages(selectedId, controller.signal)
      .then((data) => { setMessages(data); setMsgsLoading(false); })
      .catch(() => setMsgsLoading(false));
    return () => controller.abort();
  }, [selectedId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !selectedId) return;
    setSending(true);
    setSendError(null);
    try {
      await sendMessage(selectedId, text);
      setDraft("");
      const updated = await getMessages(selectedId);
      setMessages(updated);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setSending(false);
    }
  }

  return (
    <ProtectedAppShell
      eyebrow="Workspace"
      title="Messaging"
      subtitle="Conversations and direct messages within your workspace."
    >
      <div className="messaging-layout">
        {/* Sidebar: conversation list */}
        <aside className="messaging-sidebar">
          <div className="messaging-sidebar__header">
            <span className="dashboard__section-title">Conversations</span>
            <span className="messaging-sidebar__count">{conversations.length}</span>
          </div>
          <div className="messaging-thread-list">
            {convsLoading ? (
              <div className="messaging-empty">Loading…</div>
            ) : conversations.length === 0 ? (
              <div className="messaging-empty">No conversations yet.</div>
            ) : (
              conversations.map((conv) => (
                <ConversationListItem
                  key={conv.id}
                  conv={conv}
                  active={conv.id === selectedId}
                  onClick={() => setSearchParams({ conversationId: String(conv.id) })}
                />
              ))
            )}
          </div>
        </aside>

        {/* Main: message thread */}
        <div className="messaging-main">
          {!selectedConv ? (
            <div className="messaging-empty messaging-empty--center">
              <MessageCircle size={32} strokeWidth={1.5} />
              <p>Select a conversation to start reading</p>
            </div>
          ) : (
            <>
              <header className="messaging-main__header">
                <div className="messaging-main__header-title">{selectedConv.title || `Conversation #${selectedConv.id}`}</div>
                <div className="messaging-main__header-meta">
                  {selectedConv.conversation_type === "DIRECT" ? "Direct message" : `Project #${selectedConv.project_id}`}
                </div>
              </header>

              <div className="messaging-messages">
                {msgsLoading ? (
                  <div className="messaging-empty messaging-empty--center">Loading messages…</div>
                ) : messages.length === 0 ? (
                  <div className="messaging-empty messaging-empty--center">No messages yet. Say hello!</div>
                ) : (
                  messages.map((msg) => (
                    <MessageBubble
                      key={msg.id}
                      msg={msg}
                      isMine={msg.sender_user_id === myUserId}
                    />
                  ))
                )}
                <div ref={bottomRef} />
              </div>

              <form className="messaging-composer" onSubmit={(e) => void handleSend(e)}>
                {sendError && <div className="auth-form__error">{sendError}</div>}
                <div className="messaging-composer__row">
                  <input
                    className="input messaging-composer__input"
                    type="text"
                    placeholder="Write a message…"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    disabled={sending}
                    maxLength={2000}
                  />
                  <button
                    type="submit"
                    className="btn btn--primary btn--sm messaging-composer__send"
                    disabled={!draft.trim() || sending}
                    aria-label="Send message"
                  >
                    <Send size={15} />
                    {sending ? "Sending…" : "Send"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </ProtectedAppShell>
  );
}
