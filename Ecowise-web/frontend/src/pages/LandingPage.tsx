import { ArrowRight, Building2, CirclePlay, Landmark, Leaf, Network, ShieldCheck, Sparkles, Target, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";
import { useAuth } from "../auth/AuthContext";

const PLATFORM_MODULES = [
  {
    title: "Issue publishing",
    copy: "Government teams define public needs with clear scope, location, timing, and expected results.",
    icon: Landmark
  },
  {
    title: "Proposal review",
    copy: "Organizations submit structured proposals for review, comparison, and selection.",
    icon: Building2
  },
  {
    title: "Contributor participation",
    copy: "Individuals support proposals, express interest, and contribute to relevant work.",
    icon: UserRound
  },
  {
    title: "Project delivery",
    copy: "Accepted work moves into delivery with milestones, evidence, and clear oversight.",
    icon: Target
  },
  {
    title: "Intelligence services",
    copy: "Readiness, matching, and analytics support decisions with consistent operational data.",
    icon: Sparkles
  }
] as const;

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Publish the challenge",
    copy: "Public institutions publish issues with clear scope, location, and expected impact.",
    icon: Landmark,
    imageSrc: "/workflow-challenge-card.jpg",
    imageAlt: "A field survey overlooking a degraded landscape that represents a visible public challenge.",
    imagePosition: "center center"
  },
  {
    number: "02",
    title: "Review solutions",
    copy: "Organizations submit proposals. Governments review them against clear criteria.",
    icon: Building2,
    imageSrc: "/workflow-review-card.jpg",
    imageAlt: "Hands examining a branch in a forest setting that represents careful review and assessment.",
    imagePosition: "center center"
  },
  {
    number: "03",
    title: "Coordinate contributors",
    copy: "Individuals support proposals and register interest in relevant work.",
    icon: UserRound,
    imageSrc: "/workflow-contributors-card.jpg",
    imageAlt: "A green vine growing through a metal fence that represents resilience and connected action.",
    imagePosition: "center center"
  },
  {
    number: "04",
    title: "Deliver the project",
    copy: "Accepted proposals move into delivery with milestones, evidence, and reporting.",
    icon: Target,
    imageSrc: "/workflow-delivery-card.jpg",
    imageAlt: "Hands working with a moss-covered branch that represents practical delivery and implementation.",
    imagePosition: "78% center"
  }
] as const;

const ROLE_VALUES = [
  {
    title: "Government",
    copy: "Manage public calls, review proposals, and monitor delivery.",
    icon: Landmark,
    tone: "government"
  },
  {
    title: "Organizations",
    copy: "Find relevant issues, submit proposals, and deliver approved work.",
    icon: Building2,
    tone: "organization"
  },
  {
    title: "Contributors",
    copy: "Support projects, express interest, and build a record of participation.",
    icon: UserRound,
    tone: "individual"
  }
] as const;

const PROOF_METRICS = [
  { value: "1 platform", label: "for publication, review, delivery, and insights" },
  { value: "Role based", label: "access for government, organizations, and contributors" },
  { value: "Live tracking", label: "for milestones, evidence, and status" },
  { value: "Structured data", label: "for readiness, matching, and reporting" }
] as const;

const SDG_ASSETS = [
  { src: "/sdgs/SDG LOGOS/download.png", label: "SDG 1. No Poverty" },
  { src: "/sdgs/SDG LOGOS/download (1).png", label: "SDG 2. Zero Hunger" },
  { src: "/sdgs/SDG LOGOS/download (2).png", label: "SDG 3. Good Health and Well being" },
  { src: "/sdgs/SDG LOGOS/download (3).png", label: "SDG 4. Quality Education" },
  { src: "/sdgs/SDG LOGOS/download (4).png", label: "SDG 5. Gender Equality" },
  { src: "/sdgs/SDG LOGOS/download (5).png", label: "SDG 6. Clean Water and Sanitation" },
  { src: "/sdgs/SDG LOGOS/download (6).png", label: "SDG 7. Affordable and Clean Energy" },
  { src: "/sdgs/SDG LOGOS/download (7).png", label: "SDG 8. Decent Work and Economic Growth" },
  { src: "/sdgs/SDG LOGOS/download (8).png", label: "SDG 9. Industry, Innovation and Infrastructure" },
  { src: "/sdgs/SDG LOGOS/download (9).png", label: "SDG 10. Reduced Inequalities" },
  { src: "/sdgs/SDG LOGOS/download (10).png", label: "SDG 11. Sustainable Cities and Communities" },
  { src: "/sdgs/SDG LOGOS/download (11).png", label: "SDG 12. Responsible Consumption and Production" },
  { src: "/sdgs/SDG LOGOS/download (12).png", label: "SDG 13. Climate Action" },
  { src: "/sdgs/SDG LOGOS/download (13).png", label: "SDG 14. Life Below Water" },
  { src: "/sdgs/SDG LOGOS/download (14).png", label: "SDG 15. Life on Land" },
  { src: "/sdgs/SDG LOGOS/download (15).png", label: "SDG 16. Peace, Justice and Strong Institutions" },
  { src: "/sdgs/SDG LOGOS/download (16).png", label: "SDG 17. Partnerships for the Goals" }
] as const;

const STICKY_INSIGHT_POINTS = [
  "Project readiness.",
  "Matching services.",
  "Ecosystem reporting."
] as const;

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <main className="public-page" id="main-content">
        <section className="public-home-hero public-home-hero--suite">
          <div className="public-home-hero__mesh" aria-hidden="true" />
          <div className="public-shell public-home-hero__grid">
            <div className="public-home-hero__copy">
              <div className="public-home-hero__eyebrow">Ecowise platform</div>
              <h1 className="public-home-hero__title">
                A unified platform for public impact delivery.
              </h1>
              <p className="public-home-hero__subtitle">
                Ecowise connects issue publication, proposal review, project delivery, and intelligence services for government, organizations, and contributors.
              </p>
              <div className="public-home-hero__actions">
                <Link to={isAuthenticated ? "/dashboard" : "/signup"} className="btn btn--primary btn--lg">
                  Get started <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/preview" className="btn btn--ghost btn--lg">
                  <CirclePlay size={16} aria-hidden="true" /> Explore preview
                </Link>
              </div>
              <div className="hero-trust-row">
                <span><ShieldCheck size={16} aria-hidden="true" /> Structured workflow</span>
                <span><Leaf size={16} aria-hidden="true" /> SDG alignment</span>
                <span><Network size={16} aria-hidden="true" /> Shared coordination</span>
              </div>
            </div>

            <div className="hero-dashboard hero-dashboard--elevated" aria-hidden="true">
              <div className="hero-dashboard__frame">
                <div className="hero-dashboard__toolbar">
                  <strong>Ecowise Platform</strong>
                  <div className="hero-dashboard__toolbar-actions">
                    <span className="hero-dashboard__search">Work</span>
                    <span className="hero-dashboard__new">Publish issue</span>
                  </div>
                </div>
                <div className="hero-dashboard__content">
                  <aside className="hero-dashboard__sidebar">
                    <span className="is-active">Dashboard</span>
                    <span>Work</span>
                    <span>Projects</span>
                    <span>Intelligence</span>
                    <span>Profile</span>
                  </aside>
                  <div className="hero-dashboard__canvas">
                    <div className="hero-dashboard__metrics">
                      <div><strong>18</strong><span>active issues</span></div>
                      <div><strong>62</strong><span>proposals</span></div>
                      <div><strong>9</strong><span>in delivery</span></div>
                    </div>
                    <div className="hero-dashboard__cards">
                      <article>
                        <span>Issue publishing</span>
                        <strong>Urban cooling program</strong>
                        <small>Government. High priority. 12 proposals.</small>
                      </article>
                      <article>
                        <span>Proposal review</span>
                        <strong>School climate adaptation plan</strong>
                        <small>Under review. 24 contributor expressions of interest.</small>
                      </article>
                      <article>
                        <span>Project delivery</span>
                        <strong>District recycling pilot</strong>
                        <small>Milestone 3 of 5. Evidence submitted. On track.</small>
                      </article>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="public-section public-section--forest">
          <div className="public-shell">
            <div className="section-heading section-heading--center">
              <span className="section-heading__eyebrow">Platform suite</span>
              <h2 className="section-heading__title">
                One platform for the full public impact process.
              </h2>
              <p className="section-heading__subtitle">
                Ecowise supports publication, review, delivery, and intelligence in one system.
              </p>
            </div>
            <div className="suite-grid">
              {PLATFORM_MODULES.map((module) => {
                const Icon = module.icon;
                return (
                  <article key={module.title} className="suite-card">
                    <div className="suite-card__icon" aria-hidden="true"><Icon size={22} /></div>
                    <h3>{module.title}</h3>
                    <p>{module.copy}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="public-section public-section--workflow-showcase">
          <div className="public-shell">
            <div className="section-heading section-heading--center section-heading--workflow-showcase">
              <span className="section-heading__eyebrow">From challenge to impact</span>
              <h2 className="section-heading__title">
                A clear path from public brief to accountable delivery.
              </h2>
              <p className="section-heading__subtitle">
                Each stage keeps work clear, accountable, and ready for delivery.
              </p>
            </div>
            <div className="homepage-workflow__showcase-shell">
              <div className="homepage-workflow homepage-workflow--showcase">
                {WORKFLOW_STEPS.map((step) => {
                  const Icon = step.icon;
                  return (
                    <article key={step.number} className="homepage-workflow__feature-card homepage-workflow__feature-card--uniform">
                      <div className="homepage-workflow__feature-mark" aria-hidden="true">
                        <Icon size={18} />
                      </div>
                      <img
                        src={step.imageSrc}
                        alt={step.imageAlt}
                        className="homepage-workflow__feature-image"
                        style={{ objectPosition: step.imagePosition }}
                      />
                      <div className="homepage-workflow__feature-content">
                        <div className="homepage-workflow__feature-badge">Step {step.number}.</div>
                        <h3>{step.title}</h3>
                        <p>{step.copy}</p>
                        <Link to="/preview" className="homepage-workflow__feature-link">
                          Open preview <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="public-section public-section--video">
          <div className="public-shell">
            <div className="section-heading section-heading--center">
              <span className="section-heading__eyebrow">See it in action</span>
              <h2 className="section-heading__title">
                See how Ecowise supports delivery.
              </h2>
              <p className="section-heading__subtitle">
                This walkthrough shows how the platform supports publication, review, delivery, and intelligence.
              </p>
            </div>
            <div className="video-embed">
              <div className="video-embed__frame">
                <iframe
                  src="https://www.youtube.com/embed/596dU6pDEU8"
                  title="Ecowise platform walkthrough. Issue publication to project delivery."
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </section>

        <section className="public-section public-section--forest">
          <div className="public-shell">
            <div className="section-heading section-heading--center">
              <span className="section-heading__eyebrow">Built for every role</span>
              <h2 className="section-heading__title">
                A role based platform for public work.
              </h2>
            </div>
            <div className="role-value-grid">
              {ROLE_VALUES.map((role) => {
                const Icon = role.icon;
                return (
                  <article key={role.title} className={`role-value-card role-value-card--${role.tone}`}>
                    <div className="role-value-card__icon" aria-hidden="true"><Icon size={24} /></div>
                    <h3>{role.title}</h3>
                    <p>{role.copy}</p>
                    <Link
                      to={`/roles#${role.tone}`}
                      className="role-value-card__link"
                      aria-label={`Learn more about Ecowise for ${role.title}`}
                    >
                      Learn more <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="public-section">
          <div className="public-shell">
            <div className="platform-story platform-story--sticky">
              <div className="platform-story__copy">
                <span className="section-heading__eyebrow">Intelligence services</span>
                <h2 className="section-heading__title">
                  Readiness, matching, and analytics support decisions with clear operational data.
                </h2>
                <p className="section-heading__subtitle">
                  Ecowise follows a consistent sequence. Issue. Proposal. Acceptance. Project. Intelligence.
                </p>
                <div className="platform-story__list">
                  {STICKY_INSIGHT_POINTS.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
              <div className="platform-story__sticky-panel">
                <div className="platform-story__sticky-frame">
                  <div className="platform-story__panel-header">Ecosystem intelligence</div>
                  <div className="platform-story__sticky-media">
                    <div className="platform-story__media-overlay">
                      <div className="platform-story__media-chip">Network view.</div>
                      <strong>Projects, organizations, and contributors in one live view.</strong>
                      <p>Readiness, matching, and analytics use operational data from the platform.</p>
                    </div>
                  </div>
                  <div className="platform-story__mini-stats">
                    <div><strong>78/100</strong><span>project readiness</span></div>
                    <div><strong>12</strong><span>grant matches</span></div>
                    <div><strong>8</strong><span>recommended contributors</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="public-section public-section--forest">
          <div className="public-shell">
            <div className="section-heading section-heading--center">
              <span className="section-heading__eyebrow">SDG aligned impact</span>
              <h2 className="section-heading__title">
                Ecowise supports work aligned with the Sustainable Development Goals.
              </h2>
            </div>
            <div className="sdg-marquee" aria-hidden="true">
              <div className="sdg-marquee__track">
                {[...SDG_ASSETS, ...SDG_ASSETS].map((sdg, index) => (
                  <div key={`${sdg.src}-${index}`} className="sdg-marquee__card">
                    <img src={sdg.src} alt="" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="public-section">
          <div className="public-shell">
            <div className="section-heading section-heading--center">
              <span className="section-heading__eyebrow">Why it works</span>
              <h2 className="section-heading__title">
                Clear structure for each stage of delivery.
              </h2>
            </div>
            <div className="public-proof-grid">
              {PROOF_METRICS.map((metric) => (
                <article key={metric.label} className="public-proof-card">
                  <strong>{metric.value}</strong>
                  <span>{metric.label}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="public-section public-section--forest">
          <div className="public-shell">
            <div className="public-cta-band">
              <div>
                <span className="section-heading__eyebrow">Start with the platform.</span>
                <h2 className="section-heading__title">
                  Open the workspace and manage public work in one system.
                </h2>
              </div>
              <div className="public-cta-band__actions">
                <Link
                  to={isAuthenticated ? "/dashboard" : "/preview"}
                  className="btn btn--primary btn--lg"
                >
                  Open workspace
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/contact" className="btn btn--secondary btn--lg">Contact us</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
