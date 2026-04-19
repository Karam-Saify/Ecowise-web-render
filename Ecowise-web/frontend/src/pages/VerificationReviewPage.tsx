import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, Lock, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";
import { getVerificationStatus, type VerificationStatusResponse } from "../api/verification";

function deriveSteps(status: VerificationStatusResponse | null) {
  if (!status) return { emailDone: true, docActive: true, reviewLocked: true };
  // verification_status: 1 = verified, 2 = pending, other = not started
  const verified = status.verified;
  const pending = status.verification_status === 2;
  return {
    emailDone: true,
    docActive: !verified,
    docDone: verified,
    reviewLocked: !verified && !pending,
    reviewActive: pending,
  };
}

export function VerificationReviewPage() {
  const [verif, setVerif] = useState<VerificationStatusResponse | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getVerificationStatus(controller.signal)
      .then(setVerif)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const steps = deriveSteps(verif);

  const statusItems = [
    {
      title: "Email verified",
      meta: "Email address confirmed on your account.",
      tone: "success",
      icon: CheckCircle2,
      actions: ["Verified"]
    },
    {
      title: verif?.verified ? "Document verified" : "Document verification pending",
      meta: verif?.verified
        ? "Documents reviewed and approved."
        : "Submitted documents are under review.",
      tone: verif?.verified ? "success" : "pending",
      icon: verif?.verified ? CheckCircle2 : Clock3,
      actions: verif?.verified ? ["Verified"] : ["View document", "Resubmit"]
    },
    {
      title: "Profile review",
      meta: verif?.verified
        ? "Profile approved and active."
        : "Waiting for document verification to complete.",
      tone: verif?.verified ? "success" : "locked",
      icon: verif?.verified ? CheckCircle2 : Lock,
      actions: verif?.verified ? ["Approved"] : ["Locked"]
    }
  ];

  return (
    <>
      <main className="public-page">
        <section className="public-hero">
          <div className="public-shell">
            <div className="public-hero__eyebrow">Verification</div>
            <h1 className="public-hero__title">Account verification with visible next steps.</h1>
            <p className="public-hero__copy">
              This review page is meant to bridge signup and the full workspace so teams always know what is verified, pending, or locked.
            </p>
          </div>
        </section>

        <section className="public-section public-section--forest">
          <div className="public-shell">
            <div className="verification-status-card">
              <div className="verification-status-card__header">
                <ShieldCheck size={20} />
                <strong>Verification status</strong>
              </div>
              <div className="verification-progress">
                <div className="verification-progress__step is-complete">Email</div>
                <div className={`verification-progress__line${steps.emailDone ? " is-complete" : ""}`} />
                <div className={`verification-progress__step${steps.docDone ? " is-complete" : steps.docActive ? " is-active" : ""}`}>Document</div>
                <div className={`verification-progress__line${steps.docDone ? " is-complete" : ""}`} />
                <div className={`verification-progress__step${verif?.verified ? " is-complete" : steps.reviewActive ? " is-active" : ""}`}>Review</div>
              </div>
            </div>

            <div className="verification-grid">
              <div className="verification-list">
                {statusItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article key={item.title} className={`verification-item verification-item--${item.tone}`}>
                      <div className="verification-item__icon"><Icon size={18} /></div>
                      <div className="verification-item__content">
                        <strong>{item.title}</strong>
                        <p>{item.meta}</p>
                        <div className="verification-item__actions">
                          {item.actions.map((action) => (
                            <span key={action} className="verification-chip">{action}</span>
                          ))}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <aside className="verification-next-actions">
                <h2>Next actions</h2>
                <ul>
                  <li>Complete your profile details</li>
                  <li>Add team members or collaborators</li>
                  <li>Browse issues while review is in progress</li>
                </ul>
                <div className="verification-next-actions__links">
                  <Link to="/setup" className="btn btn--primary">Open onboarding</Link>
                  <Link to="/preview" className="btn btn--secondary">Open preview</Link>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
