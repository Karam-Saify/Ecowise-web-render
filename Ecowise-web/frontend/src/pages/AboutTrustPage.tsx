
import { Lock, Scale, ShieldCheck, Sparkles } from "lucide-react";
import { Footer } from "../components/Footer";

const PRINCIPLES = [
  {
    title: "Transparency",
    text: "Workflows, status, and evidence should stay visible instead of disappearing inside side channels.",
    icon: Sparkles
  },
  {
    title: "Accountability",
    text: "Accepted work should carry forward into milestones, ownership, and impact reporting.",
    icon: Scale
  },
  {
    title: "Security",
    text: "Institutional trust requires careful handling of access, auditability, and review state.",
    icon: Lock
  },
  {
    title: "Inclusion",
    text: "Public impact coordination should make room for organizations, contributors, and future funders without fragmentation.",
    icon: ShieldCheck
  }
] as const;

export function AboutTrustPage() {
  return (
    <>
      <main className="public-page">
        <section className="public-hero">
          <div className="public-shell">
            <div className="public-hero__eyebrow">About and trust</div>
            <h1 className="public-hero__title">Ecowise is meant to feel trustworthy before it feels intelligent.</h1>
            <p className="public-hero__copy">
              The platform vision is not another dashboard. It is a calm operating environment for public-impact coordination where clarity, accountability, and structured collaboration come first.
            </p>
          </div>
        </section>

        <section className="public-section public-section--forest">
          <div className="public-shell">
            <div className="trust-grid">
              {PRINCIPLES.map((principle) => {
                const Icon = principle.icon;
                return (
                  <article key={principle.title} className="trust-card">
                    <div className="trust-card__icon"><Icon size={22} /></div>
                    <h2>{principle.title}</h2>
                    <p>{principle.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="public-section">
          <div className="public-shell public-shell--narrow">
            <div className="section-heading">
              <span className="section-heading__eyebrow">Governance posture</span>
              <h2 className="section-heading__title">Honesty about maturity is part of the trust model.</h2>
            </div>
            <div className="longform-stack">
              <p>
                Phase 1 is about issue publishing, proposal review, upvotes, and contributor momentum. Phase 2 moves toward delivery. Phase 3 introduces intelligence, readiness, and deeper matching. The product should say that plainly.
              </p>
              <p>
                That means the interface should distinguish live, preview, and planned surfaces without over-claiming. Users should know what they can rely on today and what is being shaped next.
              </p>
            </div>
            <div className="transparency-metrics">
              <div><strong>8</strong><span>product layers mapped</span></div>
              <div><strong>3</strong><span>core stakeholder roles live in review</span></div>
              <div><strong>1</strong><span>shared workflow chain across the platform</span></div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
