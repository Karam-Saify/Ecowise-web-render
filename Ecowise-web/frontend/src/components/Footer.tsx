import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { isPreviewMode } from "../lib/session";

const SDG_FOOTER_ITEMS = [
  { src: "/sdgs/SDG LOGOS/download.png", label: "SDG 1: No Poverty" },
  { src: "/sdgs/SDG LOGOS/download (1).png", label: "SDG 2: Zero Hunger" },
  { src: "/sdgs/SDG LOGOS/download (2).png", label: "SDG 3: Good Health and Well-being" },
  { src: "/sdgs/SDG LOGOS/download (10).png", label: "SDG 11: Sustainable Cities and Communities" },
  { src: "/sdgs/SDG LOGOS/download (12).png", label: "SDG 13: Climate Action" },
  { src: "/sdgs/SDG LOGOS/download (16).png", label: "SDG 17: Partnerships for the Goals" },
] as const;

export function Footer() {
  const { isAuthenticated } = useAuth();
  const preview = isPreviewMode();

  return (
    <footer className="footer footer--premium">
      <div className="footer__top">
        <div className="footer__top-copy">
          <div className="footer__brand-mark" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" />
              <path d="M12 6c0 0-4 3.5-4 7 0 2.21 1.79 4 4 4s4-1.79 4-4c0-3.5-4-7-4-7z" fill="white" />
            </svg>
          </div>
          <div>
            <div className="footer__brand-name">Ecowise</div>
            <p className="footer__tagline">
              The operating system for public impact coordination, built around issues, proposals, delivery, and ecosystem intelligence.
            </p>
          </div>
        </div>
        <Link to={isAuthenticated || preview ? "/dashboard" : "/signup"} className="btn btn--primary btn--lg">
          {isAuthenticated || preview ? "Open workspace" : "Start with Ecowise"}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div className="footer__sdgs" aria-label="Sustainable Development Goals we align with">
        {SDG_FOOTER_ITEMS.map((sdg) => (
          <div key={sdg.src} className="footer__sdg-card">
            <img src={sdg.src} alt={sdg.label} />
          </div>
        ))}
      </div>

      <div className="footer__inner">
        <div>
          <h3 className="footer__col-title">Platform</h3>
          <ul className="footer__links">
            <li><Link to="/how-it-works">How it works</Link></li>
            <li><Link to="/platform">Platform map</Link></li>
            <li><Link to="/about">Trust and governance</Link></li>
            <li><Link to="/preview">Preview workspace</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="footer__col-title">Solutions</h3>
          <ul className="footer__links">
            <li><Link to="/roles#government">Government teams</Link></li>
            <li><Link to="/roles#organization">Organizations</Link></li>
            <li><Link to="/roles#individual">Contributors</Link></li>
            <li><Link to="/contact">Institutional pilots</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="footer__col-title">Workspace</h3>
          <ul className="footer__links">
            <li><Link to={isAuthenticated ? "/dashboard" : "/login"}>Dashboard</Link></li>
            <li><Link to={isAuthenticated ? "/issues" : "/signup"}>Workflows</Link></li>
            <li><Link to={isAuthenticated ? "/projects/1" : "/preview"}>Projects</Link></li>
            <li><Link to={isAuthenticated ? "/intelligence/matching" : "/about"}>Intelligence</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="footer__col-title">Company</h3>
          <ul className="footer__links">
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/about">Privacy</Link></li>
            <li><Link to="/about">Terms</Link></li>
            <li><Link to="/contact">Status</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <p>© 2026 Ecowise. Public workflows, delivery tracking, and intelligence previews in one shared platform.</p>
        <p>SDG-aligned coordination for governments, organizations, and contributors.</p>
      </div>
    </footer>
  );
}
