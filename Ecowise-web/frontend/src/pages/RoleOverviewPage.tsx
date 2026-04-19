import { useState } from "react";
import { ArrowRight, Building2, BriefcaseBusiness, Landmark, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";

const ROLES = [
  {
    id: "government",
    title: "Government",
    icon: Landmark,
    color: "government",
    summary: "Publish public challenges, compare structured proposals, and track accepted work toward delivery.",
    details: [
      "Issue publishing with urgency, geography, and expected outcomes",
      "Proposal review with visible traction and contributor support",
      "Acceptance, handoff, and project accountability"
    ],
    cta: "/signup/government"
  },
  {
    id: "organization",
    title: "Organizations",
    icon: Building2,
    color: "organization",
    summary: "Discover aligned issues, submit credible solutions, and show implementation capacity clearly.",
    details: [
      "Marketplace discovery and structured proposal submission",
      "Organization credibility through capacity and wins",
      "Transition from proposal to accepted work and execution"
    ],
    cta: "/signup/organization"
  },
  {
    id: "individual",
    title: "Individuals",
    icon: UserRound,
    color: "individual",
    summary: "Support the strongest ideas, register contributor interest, and build a visible contribution story.",
    details: [
      "Discovery by issue and cause area",
      "Upvotes, interest, and support context",
      "Future matching into projects and teams"
    ],
    cta: "/signup/individual"
  },
  {
    id: "investor",
    title: "Investors",
    icon: BriefcaseBusiness,
    color: "future",
    summary: "Future role focused on readiness, funding fit, and ecosystem-level opportunity discovery.",
    details: [
      "Readiness scoring and opportunity screening",
      "Grant and investor matching surfaces",
      "Confidence and rationale visibility"
    ],
    cta: "/platform"
  }
] as const;

const COMPARISON_ROWS = [
  ["Publish issues", "Yes", "No", "No", "Future"],
  ["Submit proposals", "Review", "Yes", "No", "No"],
  ["Upvote / interest", "View", "View", "Yes", "No"],
  ["Track delivery", "Yes", "Yes", "Limited", "Future"],
  ["Matching intelligence", "Future", "Future", "Future", "Primary"]
];

export function RoleOverviewPage() {
  const [expanded, setExpanded] = useState<string>("government");

  return (
    <>
      <main className="public-page">
        <section className="public-hero">
          <div className="public-shell">
            <div className="public-hero__eyebrow">Role overview</div>
            <h1 className="public-hero__title">Choose the path that matches how you create public impact.</h1>
            <p className="public-hero__copy">
              Ecowise stays one coherent system, but each role gets the right surface, vocabulary, and next actions.
            </p>
          </div>
        </section>

        <section className="public-section public-section--forest">
          <div className="public-shell">
            <div className="section-heading">
              <span className="section-heading__eyebrow">Comparison matrix</span>
              <h2 className="section-heading__title">A quick read across the platform roles.</h2>
            </div>
            <div className="comparison-matrix">
              <table>
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>Government</th>
                    <th>Organization</th>
                    <th>Individual</th>
                    <th>Investor</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell) => <td key={cell}>{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="public-section">
          <div className="public-shell">
            <div className="section-heading">
              <span className="section-heading__eyebrow">Detailed cards</span>
              <h2 className="section-heading__title">Each role gets a surface shaped around real work.</h2>
            </div>
            <div className="role-card-grid">
              {ROLES.map((role) => {
                const Icon = role.icon;
                const isOpen = expanded === role.id;
                return (
                  <article key={role.id} className={`role-detail-card role-detail-card--${role.color} ${isOpen ? "is-open" : ""}`}>
                    <button type="button" className="role-detail-card__toggle" onClick={() => setExpanded(role.id)}>
                      <span className="role-detail-card__icon"><Icon size={22} /></span>
                      <span>
                        <strong>{role.title}</strong>
                        <span>{role.summary}</span>
                      </span>
                    </button>
                    {isOpen ? (
                      <div className="role-detail-card__body">
                        <ul>
                          {role.details.map((detail) => <li key={detail}>{detail}</li>)}
                        </ul>
                        <Link to={role.cta} className="role-detail-card__link">
                          {role.id === "investor" ? "See planned surfaces" : `Sign up as ${role.title}`} <ArrowRight size={16} />
                        </Link>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
