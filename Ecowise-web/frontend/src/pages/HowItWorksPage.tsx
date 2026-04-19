import { useMemo, useState } from "react";
import { ArrowRight, Building2, CheckCheck, Handshake, Lightbulb, Rocket, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";

const TIMELINE_STEPS = [
  {
    number: "01",
    title: "Publish the challenge",
    body: "Government teams create an issue with urgency, geography, outcomes, funding context, and a clear review window.",
    icon: Lightbulb
  },
  {
    number: "02",
    title: "Submit structured solutions",
    body: "Organizations respond with implementation logic, budgets, timelines, and proof of delivery capacity.",
    icon: Building2
  },
  {
    number: "03",
    title: "Review traction and fit",
    body: "Public teams compare proposals while contributor momentum, upvotes, and interest create a visible signal layer.",
    icon: Users
  },
  {
    number: "04",
    title: "Accept and transition",
    body: "The strongest proposal moves into an accepted state that can carry forward into project delivery without losing context.",
    icon: CheckCheck
  },
  {
    number: "05",
    title: "Deliver and track",
    body: "Milestones, evidence, risk, and reporting turn the selected proposal into an accountable execution surface.",
    icon: Rocket
  }
] as const;

const ROLE_FLOWS = {
  government: [
    "Frame the public need with enough clarity for quality responses.",
    "Compare proposals against outcomes rather than scattered attachments.",
    "Accept with confidence and keep the delivery trail visible."
  ],
  organization: [
    "Discover issues aligned with capability and geography.",
    "Submit a structured proposal that feels legible to public teams.",
    "Carry accepted work toward handoff and execution."
  ],
  individual: [
    "Find issues and proposals that matter personally.",
    "Signal support with upvotes and contributor interest.",
    "Stay close to the strongest work as matching grows."
  ]
} as const;

const FAQS = [
  {
    q: "What is already live in the frontend review build?",
    a: "The public experience, preview workspace, issue surfaces, wins, upvotes, contributing views, and the platform map are all reviewable before backend integration."
  },
  {
    q: "Why make the workflow so explicit?",
    a: "Because institutional trust depends on legibility. Users should always know whether they are publishing, reviewing, accepting, or delivering."
  },
  {
    q: "When do matching and intelligence matter?",
    a: "After workflow quality is stable. Readiness, graph intelligence, and matching should layer on top of trusted operational data."
  }
];

export function HowItWorksPage() {
  const [activeRole, setActiveRole] = useState<keyof typeof ROLE_FLOWS>("government");
  const currentFlow = useMemo(() => ROLE_FLOWS[activeRole], [activeRole]);

  return (
    <>
      <main className="public-page">
        <section className="public-hero">
          <div className="public-shell">
            <div className="public-hero__eyebrow">How it works</div>
            <h1 className="public-hero__title">From challenge to impact, one visible chain of work.</h1>
            <p className="public-hero__copy">
              Ecowise is designed so governments, organizations, and contributors never lose the thread between issue intake, proposal review, acceptance, and delivery.
            </p>
          </div>
        </section>

        <section className="public-section public-section--forest">
          <div className="public-shell">
            <div className="section-heading">
              <span className="section-heading__eyebrow">Step by step</span>
              <h2 className="section-heading__title">The workflow is meant to feel legible, not mysterious.</h2>
            </div>
            <div className="how-timeline">
              {TIMELINE_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <article key={step.number} className={`how-timeline__item ${index % 2 === 1 ? "is-right" : ""}`}>
                    <div className="how-timeline__number">{step.number}</div>
                    <div className="how-timeline__card">
                      <div className="how-timeline__icon"><Icon size={22} /></div>
                      <h3>{step.title}</h3>
                      <p>{step.body}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="public-section">
          <div className="public-shell">
            <div className="section-heading">
              <span className="section-heading__eyebrow">Role-specific view</span>
              <h2 className="section-heading__title">The same system, seen through different operational needs.</h2>
            </div>
            <div className="role-tabs">
              {Object.keys(ROLE_FLOWS).map((role) => (
                <button
                  key={role}
                  type="button"
                  className={`role-tabs__tab ${activeRole === role ? "is-active" : ""}`}
                  onClick={() => setActiveRole(role as keyof typeof ROLE_FLOWS)}
                >
                  {role}
                </button>
              ))}
            </div>
            <div className="role-flow-panel">
              {currentFlow.map((item, index) => (
                <div key={item} className="role-flow-panel__step">
                  <span className="role-flow-panel__index">0{index + 1}</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="public-section public-section--mesh">
          <div className="public-shell">
            <div className="section-heading">
              <span className="section-heading__eyebrow">Interactive diagram</span>
              <h2 className="section-heading__title">The workflow should feel like a system, not a stack of pages.</h2>
            </div>
            <div className="workflow-diagram">
              <div className="workflow-diagram__node">
                <Building2 size={22} />
                <strong>Issue intake</strong>
                <span>Government brief</span>
              </div>
              <div className="workflow-diagram__connector" />
              <div className="workflow-diagram__node">
                <Handshake size={22} />
                <strong>Proposal review</strong>
                <span>Structured comparison</span>
              </div>
              <div className="workflow-diagram__connector" />
              <div className="workflow-diagram__node">
                <Users size={22} />
                <strong>Momentum layer</strong>
                <span>Upvotes and contributor interest</span>
              </div>
              <div className="workflow-diagram__connector" />
              <div className="workflow-diagram__node">
                <Rocket size={22} />
                <strong>Project delivery</strong>
                <span>Milestones, evidence, impact</span>
              </div>
            </div>
          </div>
        </section>

        <section className="public-section">
          <div className="public-shell">
            <div className="section-heading">
              <span className="section-heading__eyebrow">FAQ</span>
              <h2 className="section-heading__title">Questions teams usually ask before going deeper.</h2>
            </div>
            <div className="faq-list">
              {FAQS.map((item) => (
                <details key={item.q} className="faq-item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <div className="public-cta-strip">
              <div>
                <h3>Move from product explanation into product review.</h3>
                <p>Open the preview workspace or inspect the platform map while the backend connection is being prepared.</p>
              </div>
              <div className="public-cta-strip__actions">
                <Link to="/preview" className="btn btn--primary">Launch preview <ArrowRight size={16} /></Link>
                <Link to="/platform" className="btn btn--secondary">Open platform map</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
