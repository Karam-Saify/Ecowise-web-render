import { useEffect, useRef, useState, type ComponentType } from "react";
import { ArrowRight, ChevronDown, FileStack, Landmark, Leaf, Menu, ShieldCheck, Sparkles, UserRound, Users, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { isPreviewMode } from "../lib/session";

const PLATFORM_MENU = [
  {
    title: "Workflow overview",
    description: "See how issues move into proposals, acceptance, and real delivery.",
    to: "/how-it-works",
    icon: FileStack
  },
  {
    title: "Platform map",
    description: "Explore the product architecture, page families, and future layers.",
    to: "/platform",
    icon: Sparkles
  },
  {
    title: "About and trust",
    description: "Understand Ecowise's governance, transparency, and maturity posture.",
    to: "/about",
    icon: ShieldCheck
  }
] as const;

const SOLUTIONS_MENU = [
  {
    title: "For governments",
    description: "Publish challenges, compare proposals, and track implementation.",
    to: "/roles#government",
    icon: Landmark
  },
  {
    title: "For organizations",
    description: "Discover issues, build proposals, and turn wins into projects.",
    to: "/roles#organization",
    icon: Users
  },
  {
    title: "For contributors",
    description: "Support strong ideas, express interest, and stay close to delivery.",
    to: "/roles#individual",
    icon: UserRound
  }
] as const;

const RESOURCES_MENU = [
  {
    title: "Preview workspace",
    description: "Open the product in review mode before signing in.",
    to: "/preview",
    icon: Sparkles
  },
  {
    title: "Trust and readiness",
    description: "See verification, workflow clarity, and what is live today.",
    to: "/about",
    icon: ShieldCheck
  },
  {
    title: "Contact and demo",
    description: "Request a walkthrough or talk through a pilot with your team.",
    to: "/contact",
    icon: Leaf
  }
] as const;

const EcowiseMark = () => (
  <div className="navbar__mark">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1.8" />
      <path d="M12 6c0 0-4 3.5-4 7 0 2.21 1.79 4 4 4s4-1.79 4-4c0-3.5-4-7-4-7z" fill="white" />
    </svg>
  </div>
);

type MegaMenuProps = {
  label: string;
  items: ReadonlyArray<{
    title: string;
    description: string;
    to: string;
    icon: ComponentType<{ size?: number | string }>;
  }>;
  id: string;
};

function MegaMenu({ label, items, id }: MegaMenuProps) {
  const [open, setOpen] = useState(false);
  const itemRef = useRef<HTMLLIElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (itemRef.current && !itemRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  return (
    <li className={`navbar__menu-item${open ? " is-open" : ""}`} ref={itemRef}>
      <button
        type="button"
        className="navbar__menu-trigger"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        {label}
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <div
        id={id}
        className="navbar__mega"
        role="region"
        aria-label={`${label} menu`}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <div className="navbar__mega-grid">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="navbar__mega-card"
                onClick={() => setOpen(false)}
              >
                <span className="navbar__mega-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <strong>{item.title}</strong>
                <p>{item.description}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </li>
  );
}

export function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const preview = isPreviewMode();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const inWorkspace =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/issues") ||
    pathname.startsWith("/organization") ||
    pathname.startsWith("/individual") ||
    pathname.startsWith("/government") ||
    pathname.startsWith("/projects") ||
    pathname.startsWith("/intelligence") ||
    pathname.startsWith("/notifications") ||
    pathname.startsWith("/activity") ||
    pathname.startsWith("/search") ||
    pathname.startsWith("/settings");

  function handleSignOut() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <nav className="navbar" aria-label="Main navigation">
      <div className="navbar__inner">
        <Link to="/" className="navbar__brand">
          <EcowiseMark />
          <span className="navbar__wordmark">Eco<span>wise</span></span>
        </Link>

        {!inWorkspace && (
          <div className="navbar__nav" aria-label="Primary navigation">
            <ul className="navbar__links" role="list">
              <MegaMenu label="Platform" items={PLATFORM_MENU} id="mega-platform" />
              <MegaMenu label="Solutions" items={SOLUTIONS_MENU} id="mega-solutions" />
              <li><Link to="/roles" className="navbar__plain-link">Roles</Link></li>
              <MegaMenu label="Resources" items={RESOURCES_MENU} id="mega-resources" />
            </ul>
          </div>
        )}

        <div className="navbar__spacer" />

        <div className="navbar__actions">
          <div className="navbar__phase-dot" aria-label="Platform status: Preview phase">Preview</div>

          {!isAuthenticated && !preview && (
            <>
              <Link to="/login" className="btn-nav-ghost">Sign in</Link>
              <Link to="/signup" className="btn-nav-primary">
                Get started
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </>
          )}

          {(isAuthenticated || preview) && (
            <>
              <Link to="/dashboard" className="btn-nav-ghost">
                {inWorkspace ? "Dashboard" : "Open workspace"}
              </Link>
              <button type="button" className="btn-nav-ghost" onClick={handleSignOut}>
                {preview ? "Exit preview" : "Sign out"}
              </button>
            </>
          )}

          {!inWorkspace && (
            <button
              type="button"
              className="navbar__hamburger"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {!inWorkspace && (
        <div
          id="mobile-nav"
          className={`navbar__mobile-drawer${mobileOpen ? " is-open" : ""}`}
          aria-hidden={!mobileOpen}
        >
          <nav aria-label="Mobile navigation">
            <div className="navbar__mobile-section">
              <p className="navbar__mobile-section-label">Platform</p>
              {PLATFORM_MENU.map((item) => (
                <Link key={item.title} to={item.to} className="navbar__mobile-link" onClick={() => setMobileOpen(false)}>
                  {item.title}
                </Link>
              ))}
            </div>
            <div className="navbar__mobile-section">
              <p className="navbar__mobile-section-label">Solutions</p>
              {SOLUTIONS_MENU.map((item) => (
                <Link key={item.title} to={item.to} className="navbar__mobile-link" onClick={() => setMobileOpen(false)}>
                  {item.title}
                </Link>
              ))}
            </div>
            <div className="navbar__mobile-section">
              <p className="navbar__mobile-section-label">Resources</p>
              {RESOURCES_MENU.map((item) => (
                <Link key={item.title} to={item.to} className="navbar__mobile-link" onClick={() => setMobileOpen(false)}>
                  {item.title}
                </Link>
              ))}
            </div>
            <div className="navbar__mobile-section">
              <Link to="/roles" className="navbar__mobile-link" onClick={() => setMobileOpen(false)}>Roles</Link>
              {!isAuthenticated && !preview && (
                <>
                  <Link to="/login" className="navbar__mobile-link" onClick={() => setMobileOpen(false)}>Sign in</Link>
                  <Link to="/signup" className="navbar__mobile-link navbar__mobile-link--cta" onClick={() => setMobileOpen(false)}>Get started</Link>
                </>
              )}
              {(isAuthenticated || preview) && (
                <>
                  <Link to="/dashboard" className="navbar__mobile-link" onClick={() => setMobileOpen(false)}>Open workspace</Link>
                  <button type="button" className="navbar__mobile-link navbar__mobile-link--btn" onClick={handleSignOut}>
                    {preview ? "Exit preview" : "Sign out"}
                  </button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </nav>
  );
}
