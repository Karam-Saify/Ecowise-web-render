import { type FormEvent, useMemo, useRef, useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { Footer } from "../components/Footer";

const TABS = ["demo", "support", "partnership"] as const;
type Tab = (typeof TABS)[number];

const TAB_LABELS: Record<Tab, string> = {
  demo: "Demo",
  support: "Support",
  partnership: "Partnership"
};

const TAB_META: Record<Tab, { title: string; description: string }> = {
  demo: {
    title: "Request a demo",
    description: "For institutions, ministries, municipalities, and partners who want to review the platform in context."
  },
  support: {
    title: "Get support",
    description: "For product questions, preview-build issues, and review feedback while the frontend is stabilizing."
  },
  partnership: {
    title: "Explore a partnership",
    description: "For accelerators, NGOs, implementation networks, and ecosystem collaborators."
  }
};

export function ContactDemoPage() {
  const [activeTab, setActiveTab] = useState<Tab>("demo");
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const meta = useMemo(() => TAB_META[activeTab], [activeTab]);
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("full_name") ?? "").trim();
    const email = String(data.get("work_email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name || !email || !message) {
      setSubmitError("Please fill in your name, work email, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSubmitError("Please enter a valid work email address.");
      return;
    }

    // No backend yet — show a confirmation state
    setSubmitError(null);
    setSubmitted(true);
    formRef.current?.reset();
  }

  return (
    <>
      <main className="public-page" id="main-content">
        <section className="public-hero">
          <div className="public-shell">
            <div className="public-hero__eyebrow">Contact and demo</div>
            <h1 className="public-hero__title">Start the conversation from the right context.</h1>
            <p className="public-hero__copy">
              Whether you want a demo, support, or a partnership conversation, the public surface should make the entry point clear and calm.
            </p>
          </div>
        </section>

        <section className="public-section public-section--forest">
          <div className="public-shell">
            <div className="contact-grid">
              <div className="contact-panel">
                <h2>Contact information</h2>
                <p>Use the form to route the conversation correctly, or reach out through the channels below.</p>
                <div className="contact-list">
                  <div><Mail size={18} aria-hidden="true" /> <span>hello@ecowise.app</span></div>
                  <div><Phone size={18} aria-hidden="true" /> <span>+961 1 000 000</span></div>
                  <div><MapPin size={18} aria-hidden="true" /> <span>Beirut, Paris, remote collaboration</span></div>
                </div>
                <div className="contact-offices">
                  <strong>Office modes</strong>
                  <span>Public sector pilots</span>
                  <span>Organization partnerships</span>
                  <span>Frontend preview review</span>
                </div>
              </div>

              <div className="contact-form-card">
                {/* Tab bar */}
                <div className="contact-tabs" role="tablist" aria-label="Contact type">
                  {TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      id={`contact-tab-${tab}`}
                      aria-selected={activeTab === tab}
                      aria-controls={`contact-panel-${tab}`}
                      className={`contact-tabs__tab ${activeTab === tab ? "is-active" : ""}`}
                      onClick={() => { setActiveTab(tab); setSubmitted(false); setSubmitError(null); }}
                    >
                      {TAB_LABELS[tab]}
                    </button>
                  ))}
                </div>

                <div
                  id={`contact-panel-${activeTab}`}
                  role="tabpanel"
                  aria-labelledby={`contact-tab-${activeTab}`}
                >
                  <div className="contact-form-card__header">
                    <h2>{meta.title}</h2>
                    <p>{meta.description}</p>
                  </div>

                  {submitted && (
                    <div className="auth-form__success" role="status" style={{ marginBottom: "16px" }}>
                      Thanks — your message has been received. We will get back to you shortly.
                    </div>
                  )}

                  <form className="contact-form" onSubmit={handleSubmit} noValidate ref={formRef}>
                    {submitError && (
                      <div className="auth-form__error" role="alert" style={{ marginBottom: "12px" }}>
                        {submitError}
                      </div>
                    )}

                    <div className="field">
                      <label htmlFor="contact-name" className="field__label field__label--req">Full name</label>
                      <input
                        id="contact-name"
                        name="full_name"
                        className="input input--dark"
                        type="text"
                        autoComplete="name"
                        placeholder="Your name"
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="contact-email" className="field__label field__label--req">Work email</label>
                      <input
                        id="contact-email"
                        name="work_email"
                        className="input input--dark"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        placeholder="name@organization.org"
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="contact-org" className="field__label">Organization</label>
                      <input
                        id="contact-org"
                        name="organization"
                        className="input input--dark"
                        type="text"
                        autoComplete="organization"
                        placeholder="Organization or institution"
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="contact-message" className="field__label field__label--req">Message</label>
                      <textarea
                        id="contact-message"
                        name="message"
                        className="input input--dark textarea"
                        placeholder="Tell us what you need from Ecowise."
                        required
                      />
                    </div>

                    <button type="submit" className="btn btn--primary btn--lg">Send request</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
