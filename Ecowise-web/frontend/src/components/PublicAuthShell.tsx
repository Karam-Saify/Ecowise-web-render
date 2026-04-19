import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

type Highlight = {
  label: string;
  value: string;
  text: string;
};

type PublicAuthShellProps = {
  backTo: string;
  backLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  highlights: Highlight[];
  children: ReactNode;
  footer?: ReactNode;
  quote?: string;
  brandPatternLabel?: string;
  /** Applied to auth-shell__card (e.g. "auth-shell__card--wide") */
  panelClassName?: string;
};

export function PublicAuthShell({
  backTo,
  backLabel,
  eyebrow,
  title,
  subtitle,
  highlights,
  children,
  footer,
  quote = "Connecting public-sector needs with credible solutions.",
  brandPatternLabel = "Abstract ecosystem pattern",
  panelClassName = ""
}: PublicAuthShellProps) {
  return (
    <div className="auth-shell">
      <div className="auth-shell__bg" aria-hidden="true" />
      <div className="auth-shell__inner">

        <aside className="auth-shell__aside" aria-label="Platform information">
          <Link to={backTo} className="auth-shell__back">
            <ArrowLeft size={14} aria-hidden="true" /> {backLabel}
          </Link>

          <div className="auth-shell__brand">
            <div className="auth-shell__brand-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1.8" />
                <path d="M12 6c0 0-4 3.5-4 7 0 2.21 1.79 4 4 4s4-1.79 4-4c0-3.5-4-7-4-7z" fill="white" />
              </svg>
            </div>
            <div>
              <span className="auth-shell__brand-name">Ecowise</span>
              <span className="auth-shell__brand-sub">Coordination workspace</span>
            </div>
          </div>

          <div className="auth-shell__eyebrow">{eyebrow}</div>
          <h1 className="auth-shell__title">{title}</h1>
          <p className="auth-shell__subtitle">{subtitle}</p>
          <div className="auth-shell__pattern" aria-hidden="true">
            <span>{brandPatternLabel}</span>
          </div>
          <p className="auth-shell__quote">{quote}</p>

          <div className="auth-shell__highlights">
            {highlights.map((item) => (
              <div key={`${item.label}-${item.value}`} className="auth-shell__highlight">
                <div className="auth-shell__highlight-label">{item.label}</div>
                <div className="auth-shell__highlight-value">{item.value}</div>
                <p className="auth-shell__highlight-text">{item.text}</p>
              </div>
            ))}
          </div>
        </aside>

        <main className="auth-shell__main" id="main-content">
          <div className={`auth-shell__card ${panelClassName}`.trim()}>
            {children}
          </div>
          {footer && <div className="auth-shell__footer">{footer}</div>}
        </main>

      </div>
    </div>
  );
}
