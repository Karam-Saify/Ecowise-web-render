import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Footer } from "../components/Footer";

export function NotFoundPage() {
  return (
    <>
      <main className="public-page" id="main-content">
        <section className="public-hero" style={{ minHeight: "60vh", display: "flex", alignItems: "center" }}>
          <div className="public-shell" style={{ textAlign: "center", width: "100%" }}>
            <div className="public-hero__eyebrow">404 — Page not found</div>
            <h1 className="public-hero__title">This page does not exist.</h1>
            <p className="public-hero__copy" style={{ maxWidth: "480px", margin: "0 auto 32px" }}>
              The URL you followed may be outdated, mistyped, or the page may have moved.
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/" className="btn btn--primary btn--lg">
                Back to home <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/how-it-works" className="btn btn--secondary btn--lg">
                How it works
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
