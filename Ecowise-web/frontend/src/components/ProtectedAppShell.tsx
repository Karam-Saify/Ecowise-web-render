import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  CircleHelp,
  Compass,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Orbit,
  Search,
  ShieldCheck,
  UserRound,
  Workflow
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { getPrimaryRoleLabel, getRoleFlags } from "../lib/roles";
import { isPreviewMode } from "../lib/session";
import { API_URL } from "../api/client";
import { getToken } from "../lib/session";
import { getNotifications } from "../api/notifications";

function useNotificationCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (isPreviewMode()) return;

    const token = getToken();
    if (!token) return;

    let pollInterval: ReturnType<typeof setInterval> | null = null;

    // Attempt SSE; if it fails or isn't supported, fall back to 60s polling.
    const poll = () => {
      getNotifications().then((data) => setCount(data.conversations.length)).catch(() => {});
    };

    if (typeof EventSource !== "undefined") {
      const url = `${API_URL}/api/v1/notifications/stream`;
      const es = new EventSource(`${url}?token=${encodeURIComponent(token)}`);

      es.onmessage = (ev) => {
        const n = parseInt(ev.data, 10);
        if (!isNaN(n)) setCount(n);
      };

      es.onerror = () => {
        es.close();
        // SSE failed — fall back to 60s polling.
        poll();
        pollInterval = setInterval(poll, 60_000);
      };

      return () => {
        es.close();
        if (pollInterval) clearInterval(pollInterval);
      };
    }

    // SSE not supported — use polling directly.
    poll();
    pollInterval = setInterval(poll, 60_000);
    return () => { if (pollInterval) clearInterval(pollInterval); };
  }, []);

  return count;
}

type ProtectedAppShellProps = {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
  children: ReactNode;
  contentClassName?: string;
};

type NavItem = {
  label: string;
  to: string;
  icon: ReactNode;
  matchPrefixes?: string[];
  badge?: string;
};

function matchesPath(pathname: string, item: NavItem): boolean {
  return (item.matchPrefixes ?? [item.to]).some((prefix) => pathname.startsWith(prefix));
}

export function ProtectedAppShell({
  title,
  subtitle,
  eyebrow,
  actions,
  children,
  contentClassName = ""
}: ProtectedAppShellProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();
  const preview = isPreviewMode();
  const notifCount = useNotificationCount();
  const flags = getRoleFlags(user.roles);
  const roleLabel = getPrimaryRoleLabel(flags);
  const searchValue = new URLSearchParams(location.search).get("q") ?? "";

  const workItem: NavItem = flags.organization
    ? {
        label: "Work",
        to: "/organization/discover",
        matchPrefixes: ["/organization/discover", "/organization/proposals", "/issues"],
        icon: <Workflow size={15} aria-hidden="true" />
      }
    : flags.individual
      ? {
          label: "Work",
          to: "/individual/discover",
          matchPrefixes: ["/individual/discover", "/issues/upvotes", "/issues/contributing", "/issues"],
          icon: <Workflow size={15} aria-hidden="true" />
        }
      : {
          label: "Work",
          to: "/issues",
          matchPrefixes: ["/issues"],
          icon: <Workflow size={15} aria-hidden="true" />
        };

  const projectsItem: NavItem = flags.organization
    ? {
        label: "Projects",
        to: "/issues/wins",
        matchPrefixes: ["/issues/wins", "/projects"],
        icon: <Compass size={15} aria-hidden="true" />
      }
    : flags.government
      ? {
          label: "Projects",
          to: "/government/projects",
          matchPrefixes: ["/government/projects", "/government/reports", "/projects"],
          icon: <Compass size={15} aria-hidden="true" />
        }
      : {
          label: "Projects",
          to: "/issues/contributing",
          matchPrefixes: ["/projects", "/issues/contributing"],
          icon: <Compass size={15} aria-hidden="true" />
        };

  const profileItem: NavItem = flags.organization
    ? {
        label: "Profile",
        to: "/organization/profile",
        matchPrefixes: ["/organization/profile", "/settings", "/verification"],
        icon: <UserRound size={15} aria-hidden="true" />
      }
    : flags.individual
      ? {
          label: "Profile",
          to: "/individual/profile",
          matchPrefixes: ["/individual/profile", "/settings", "/verification"],
          icon: <UserRound size={15} aria-hidden="true" />
        }
      : {
          label: "Profile",
          to: "/settings",
          matchPrefixes: ["/settings", "/verification"],
          icon: <UserRound size={15} aria-hidden="true" />
        };

  const coreItems: NavItem[] = [
    {
      label: "Dashboard",
      to: "/dashboard",
      matchPrefixes: ["/dashboard"],
      icon: <LayoutDashboard size={15} aria-hidden="true" />
    },
    workItem,
    projectsItem,
    {
      label: "Intelligence",
      to: "/intelligence/matching",
      matchPrefixes: ["/intelligence"],
      icon: <Orbit size={15} aria-hidden="true" />
    },
    profileItem,
    ...(flags.admin ? [{
      label: "Admin",
      to: "/admin",
      matchPrefixes: ["/admin"],
      icon: <ShieldCheck size={15} aria-hidden="true" />
    }] : [])
  ];

  const utilityItems: NavItem[] = [
    {
      label: "Messages",
      to: "/messaging",
      matchPrefixes: ["/messaging"],
      icon: <MessageSquare size={15} aria-hidden="true" />
    },
    {
      label: "Notifications",
      to: "/notifications",
      matchPrefixes: ["/notifications"],
      icon: <Bell size={15} aria-hidden="true" />
    },
    {
      label: "Activity",
      to: "/activity",
      matchPrefixes: ["/activity", "/search"],
      icon: <Compass size={15} aria-hidden="true" />
    },
    {
      label: "Platform map",
      to: "/platform",
      matchPrefixes: ["/platform"],
      icon: <CircleHelp size={15} aria-hidden="true" />,
      badge: preview ? "Review" : undefined
    }
  ];

  function handleSignOut() {
    logout();
    navigate("/login", { replace: true });
  }

  function handleSearchSubmit(formData: FormData) {
    const q = String(formData.get("workspace-search") ?? "").trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <div className="shell">
      <aside className="shell__sidebar" aria-label="Workspace sidebar">
        <Link to="/dashboard" className="shell__brand">
          <div className="shell__brand-mark" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1.8" />
              <path d="M12 6c0 0-4 3.5-4 7 0 2.21 1.79 4 4 4s4-1.79 4-4c0-3.5-4-7-4-7z" fill="white" />
            </svg>
          </div>
          <div>
            <span className="shell__brand-name">Ecowise</span>
            <span className="shell__brand-meta">{roleLabel} workspace</span>
          </div>
        </Link>

        <nav aria-label="Workspace navigation">
          <div className="shell__nav-section">
            <div className="shell__nav-label" aria-hidden="true">Navigate</div>
            {coreItems.map((item) => {
              const isActive = matchesPath(location.pathname, item);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`shell__nav-item${isActive ? " active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {item.icon}
                  {item.label}
                  {item.badge && <span className="shell__nav-badge">{item.badge}</span>}
                </Link>
              );
            })}
          </div>

          <div className="shell__nav-section">
            <div className="shell__nav-label" aria-hidden="true">Utilities</div>
            {utilityItems.map((item) => {
              const isActive = matchesPath(location.pathname, item);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`shell__nav-item${isActive ? " active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {item.icon}
                  {item.label}
                  {item.badge && <span className="shell__nav-badge">{item.badge}</span>}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="shell__sidebar-footer">
          <div className="shell__user-card">
            <div className="shell__user-avatar" aria-hidden="true">
              {roleLabel.charAt(0)}
            </div>
            <div>
              <div className="shell__user-name">{roleLabel}</div>
              <div className="shell__user-role">
                {preview ? "Preview mode" : `#${user.user_id ?? "-"}`}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="shell__signout"
            onClick={handleSignOut}
          >
            <LogOut size={14} aria-hidden="true" />
            {preview ? "Exit preview" : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="shell__main">
        <header className="shell__header">
          <div className="shell__header-copy">
            {eyebrow && <span className="shell__header-eyebrow">{eyebrow}</span>}
            <h1 className="shell__header-title">{title}</h1>
            {subtitle && <p className="shell__header-subtitle">{subtitle}</p>}
          </div>
          <form
            className="shell__search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              handleSearchSubmit(new FormData(event.currentTarget));
            }}
          >
            <Search size={18} aria-hidden="true" />
            <label htmlFor="workspace-search" className="sr-only">Search workspace</label>
            <input
              id="workspace-search"
              name="workspace-search"
              defaultValue={searchValue}
              placeholder="Search work, proposals, organizations, projects..."
            />
          </form>
          {actions && <div className="shell__header-actions">{actions}</div>}
          <div className="shell__header-utilities">
            <Link
              to="/notifications"
              className="shell__utility-btn"
              aria-label={`Notifications${notifCount > 0 ? ` — ${notifCount}` : ""}`}
            >
              <Bell size={18} aria-hidden="true" />
              {notifCount > 0 && (
                <span className="shell__utility-badge" aria-hidden="true">
                  {notifCount > 99 ? "99+" : notifCount}
                </span>
              )}
            </Link>
            <Link to="/platform" className="shell__utility-btn" aria-label="Help and platform map">
              <CircleHelp size={18} aria-hidden="true" />
            </Link>
            <Link to={profileItem.to} className="shell__profile-chip" aria-label={`${roleLabel} profile and settings`}>
              <div className="shell__profile-avatar" aria-hidden="true">{roleLabel.charAt(0)}</div>
              <span aria-hidden="true">{roleLabel}</span>
              <ChevronDown size={16} aria-hidden="true" />
            </Link>
          </div>
        </header>

        {preview && (
          <div className="shell__preview-banner" role="status">
            <strong>Preview mode active —</strong>&nbsp;running on local demo data so you can review flows before the backend is connected.
          </div>
        )}

        <nav className="shell__mobile-nav" aria-label="Mobile navigation">
          {[...coreItems, ...utilityItems].map((item) => {
            const isActive = matchesPath(location.pathname, item);
            return (
              <Link
                key={`m-${item.label}`}
                to={item.to}
                className={`shell__mobile-nav-item${isActive ? " active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={`shell__content ${contentClassName}`.trim()} id="main-content">
          {children}
        </div>
      </div>
    </div>
  );
}
