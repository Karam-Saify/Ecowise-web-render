import { useEffect, useState } from "react";
import { Globe2, Link2, MapPinned, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getMyProfile, type OrganizationProfile } from "../api/profile";
import { getDashboardStats, type DashboardStat } from "../api/dashboard";

const ORG_KIND_LABEL: Record<string, string> = {
  ngo: "NGO",
  nonprofit: "Non-profit",
  social_enterprise: "Social enterprise",
  private_company: "Private company",
  cooperative: "Cooperative",
  research: "Research institution",
  foundation: "Foundation"
};

export function OrganizationProfilePage() {
  const [profile, setProfile] = useState<OrganizationProfile | null>(null);
  const [stats, setStats] = useState<DashboardStat[]>([]);

  useEffect(() => {
    const ctrl = new AbortController();
    getMyProfile(ctrl.signal)
      .then((data) => setProfile(data.profile as OrganizationProfile))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    getDashboardStats(ctrl.signal)
      .then((data) => setStats(data.stats))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  const orgName = profile?.organization_name || "Organization";
  const initial = orgName.charAt(0).toUpperCase();
  const location = profile ? [profile.city, profile.country].filter(Boolean).join(", ") : "";
  const kindLabel = profile?.organization_kind
    ? (ORG_KIND_LABEL[profile.organization_kind.toLowerCase()] ?? profile.organization_kind)
    : null;

  return (
    <ProtectedAppShell
      eyebrow="Organization operations"
      title="Organization profile"
      subtitle="Present trust, capability, delivery credibility, and public-facing evidence in one profile layer."
      actions={
        <>
          <button className="btn btn--secondary btn--sm">Share</button>
          <Link to="/settings" className="btn btn--primary btn--sm">Edit profile</Link>
        </>
      }
    >
      <div className="org-page">
        <section className="org-profile-hero">
          <div className="org-profile-hero__cover" />
          <div className="org-profile-hero__body">
            <div className="org-profile-hero__logo">{initial}</div>
            <div>
              <h2>{orgName}</h2>
              <div className="org-profile-hero__meta">
                {profile?.verification_status === 1 && (
                  <span className="ui-badge ui-badge--accepted"><ShieldCheck size={14} /> Verified</span>
                )}
                {kindLabel && <span className="ui-badge">{kindLabel}</span>}
                {location && <span><Globe2 size={14} /> {location}</span>}
              </div>
            </div>
          </div>
        </section>

        {/* Live proposal stats */}
        {stats.length > 0 && (
          <section className="stat-band" aria-label="Proposal statistics">
            {stats.map((s) => (
              <article key={s.label} className="stat-card">
                <span className="stat-card__label">{s.label}</span>
                <strong className="stat-card__value">{s.value}</strong>
              </article>
            ))}
          </section>
        )}

        <div className="dashboard__workflow-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Mission</div>
              <p className="settings-panel__section-desc">{profile?.mission || "No mission statement added yet."}</p>
              {profile?.website_url && (
                <a
                  href={profile.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--ghost btn--sm"
                  style={{ marginTop: 12, display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  <Link2 size={14} /> Visit website
                </a>
              )}
            </div>
          </section>

          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Implementation capacity</div>
              <p className="settings-panel__section-desc">
                {profile?.implementation_capacity || "Implementation capacity not specified. Add this in your profile settings to help governments assess your fit."}
              </p>
            </div>
          </section>
        </div>

        <section className="settings-panel">
          <div className="settings-panel__section">
            <div className="dashboard__section-title">Geographic footprint</div>
            <div className="org-footprint">
              <div className="org-footprint__map"><MapPinned size={28} /></div>
              <div className="org-side-list">
                {location
                  ? <p>{location}</p>
                  : <p style={{ opacity: 0.5 }}>Location not set. Add your location in settings to appear in geographic filtering.</p>}
              </div>
            </div>
          </div>
        </section>

        <section className="settings-panel">
          <div className="settings-panel__section">
            <div className="dashboard__section-title">Trust &amp; evidence</div>
            <p className="settings-panel__section-desc">
              Evidence, certifications, and past impact reports strengthen your credibility with governments and funders.
              Evidence submission is coming soon — track progress in the platform roadmap.
            </p>
            <Link to="/platform" className="btn btn--ghost btn--sm" style={{ marginTop: 12, display: "inline-flex" }}>
              View platform roadmap →
            </Link>
          </div>
        </section>

        <section className="settings-panel">
          <div className="settings-panel__section">
            <div className="dashboard__section-title">Proposals &amp; wins</div>
            <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
              <Link to="/organization/proposals" className="btn btn--ghost btn--sm">View proposals</Link>
              <Link to="/issues/wins" className="btn btn--ghost btn--sm">View accepted wins</Link>
            </div>
          </div>
        </section>
      </div>
    </ProtectedAppShell>
  );
}
