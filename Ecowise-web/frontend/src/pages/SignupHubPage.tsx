import { Building2, Landmark, Rocket, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { PublicAuthShell } from "../components/PublicAuthShell";

const ACCOUNT_TYPES = [
  {
    id: "government",
    title: "Government",
    blurb: "Public institutions, municipalities, ministries, and departments coordinating public needs.",
    to: "/signup/government",
    ready: true,
    icon: Landmark,
    tone: "government"
  },
  {
    id: "organization",
    title: "Organization",
    blurb: "NGOs, startups, companies, and universities responding with structured solutions.",
    to: "/signup/organization",
    ready: true,
    icon: Building2,
    tone: "organization"
  },
  {
    id: "individual",
    title: "Individual",
    blurb: "Specialists, volunteers, experts, and contributors supporting meaningful public-impact work.",
    to: "/signup/individual",
    ready: true,
    icon: UserRound,
    tone: "individual"
  }
] as const;

const COMING_SOON = ["Investor", "Grant Funder", "Specialist Network"];

export function SignupHubPage() {
  return (
    <PublicAuthShell
      backTo="/"
      backLabel="Back to home"
      eyebrow="Join"
      title="Choose your role."
      subtitle="Select the path that best describes how you participate in the Ecowise ecosystem today."
      quote="Specialized entry points, one shared platform language."
      brandPatternLabel="Role-aware entry surface"
      highlights={[
        {
          label: "Current product",
          value: "Role-aware access",
          text: "Government, organization, and individual onboarding are shaped around the workflows each role actually needs."
        },
        {
          label: "Why this matters",
          value: "Clean backend handoff",
          text: "Structured onboarding makes it easier to connect the frontend directly to backend entities and verification logic."
        },
        {
          label: "Next wave",
          value: "Future roles",
          text: "Investor, grant, and specialist experiences will layer in after the core workflow foundation is stable."
        }
      ]}
      footer={<p>Already have an account? <Link to="/login">Log in</Link></p>}
      panelClassName="auth-shell__card--wide"
    >
      <div className="auth-form__eyebrow">Create an account</div>
      <h2 className="auth-form__title">Choose your role</h2>
      <p className="auth-form__subtitle">Select the path that best describes you.</p>

      <div className="signup-role-grid">
        {ACCOUNT_TYPES.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.id} to={card.to} className={`signup-role-card signup-role-card--${card.tone}`}>
              <span className="signup-role-card__icon"><Icon size={28} /></span>
              <strong>{card.title}</strong>
              <p>{card.blurb}</p>
              <span className="signup-role-card__cta">Select</span>
            </Link>
          );
        })}
      </div>

      <div className="signup-coming-soon">
        <div className="signup-coming-soon__title"><Rocket size={16} /> Coming soon</div>
        <div className="signup-coming-soon__items">
          {COMING_SOON.map((item) => <span key={item}>{item}</span>)}
        </div>
      </div>
    </PublicAuthShell>
  );
}
