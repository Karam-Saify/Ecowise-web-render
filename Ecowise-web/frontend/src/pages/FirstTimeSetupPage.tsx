import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Footer } from "../components/Footer";

const TRACKS = {
  government: [
    { title: "Welcome", body: "A short product intro so public teams understand the issue-to-project chain." },
    { title: "Team setup", body: "Invite colleagues who review, publish, and follow delivery." },
    { title: "Issue preferences", body: "Set focus areas and categories that matter to your jurisdiction." },
    { title: "First issue", body: "Start a guided issue or skip and return later." },
    { title: "Complete", body: "Finish with a dashboard walkthrough and next actions." }
  ],
  organization: [
    { title: "Welcome", body: "See how structured proposals and capacity signals shape trust." },
    { title: "Profile enhancement", body: "Add the details that make your organization easier to assess." },
    { title: "Issue discovery", body: "Browse and save issues that fit your mission and geography." },
    { title: "Proposal template", body: "Create a draft template for future submissions." },
    { title: "Complete", body: "Land in the dashboard with a clearer starting point." }
  ],
  individual: [
    { title: "Welcome", body: "Understand how individual support and contribution fit into the system." },
    { title: "Interest tuning", body: "Choose cause areas, availability, and preferred contribution modes." },
    { title: "Discovery", body: "Browse issues and proposals that deserve attention." },
    { title: "First engagement", body: "Upvote or leave contributor interest to create momentum." },
    { title: "Complete", body: "End with a dashboard tour and contribution shortlist." }
  ]
} as const;

export function FirstTimeSetupPage() {
  const [track, setTrack] = useState<keyof typeof TRACKS>("government");
  const [step, setStep] = useState(0);
  const steps = useMemo(() => TRACKS[track], [track]);
  const current = steps[step];
  const progress = ((step + 1) / steps.length) * 100;

  return (
    <>
      <main className="public-page">
        <section className="public-hero">
          <div className="public-shell">
            <div className="public-hero__eyebrow">First-time setup</div>
            <h1 className="public-hero__title">A calm onboarding wizard for the first real steps inside Ecowise.</h1>
            <p className="public-hero__copy">
              The setup flow should feel structured and encouraging, not bureaucratic. This screen previews that onboarding pattern for all three live roles.
            </p>
          </div>
        </section>

        <section className="public-section public-section--forest">
          <div className="public-shell public-shell--narrow">
            <div className="setup-track-tabs">
              {Object.keys(TRACKS).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`setup-track-tabs__tab ${track === key ? "is-active" : ""}`}
                  onClick={() => {
                    setTrack(key as keyof typeof TRACKS);
                    setStep(0);
                  }}
                >
                  {key}
                </button>
              ))}
            </div>

            <div className="setup-wizard">
              <div className="setup-wizard__progress">
                <span>Step {step + 1} of {steps.length}</span>
                <div className="setup-wizard__bar"><span style={{ width: `${progress}%` }} /></div>
              </div>

              <div className="setup-wizard__illustration">
                <Sparkles size={28} />
              </div>

              <h2>{current.title}</h2>
              <p>{current.body}</p>

              <div className="setup-wizard__interactive">
                <span>Interactive content for this step</span>
              </div>

              <div className="setup-wizard__actions">
                <button type="button" className="btn btn--secondary" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
                  <ArrowLeft size={16} /> Previous
                </button>
                <button type="button" className="btn btn--ghost">Skip for now</button>
                <button type="button" className="btn btn--primary" onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))} disabled={step === steps.length - 1}>
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
