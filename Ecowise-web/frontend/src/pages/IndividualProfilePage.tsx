import { useEffect, useState } from "react";
import { Globe2, Linkedin, MapPin, Star, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { getMyProfile, type IndividualProfile } from "../api/profile";
import { getDashboardStats, type DashboardStat } from "../api/dashboard";

const AVAILABILITY_LABEL: Record<number, string> = {
  12: "Available",
  13: "Partially available",
  14: "Unavailable",
  15: "Open to opportunities"
};

export function IndividualProfilePage() {
  const [profile, setProfile] = useState<IndividualProfile | null>(null);
  const [stats, setStats] = useState<DashboardStat[]>([]);

  useEffect(() => {
    const ctrl = new AbortController();
    getMyProfile(ctrl.signal)
      .then((data) => setProfile(data.profile as IndividualProfile))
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

  const displayName = profile
    ? `${profile.first_name} ${profile.last_name}`.trim() || "Individual User"
    : "Individual User";
  const initial = displayName.charAt(0).toUpperCase();
  const location = profile ? [profile.city, profile.country].filter(Boolean).join(", ") : "";
  const availability = profile?.availability_status
    ? AVAILABILITY_LABEL[profile.availability_status] ?? "Status unknown"
    : null;

  return (
    <ProtectedAppShell
      eyebrow="Individual"
      title="My profile"
      subtitle="Build a visible contributor profile with skills, availability, links, and contribution history."
      actions={
        <>
          <button className="btn btn--secondary btn--sm">Share profile</button>
          <Link to="/settings" className="btn btn--primary btn--sm">Edit profile</Link>
        </>
      }
    >
      <div className="individual-page">
        <section className="individual-profile-hero">
          <div className="individual-profile-hero__cover" />
          <div className="individual-profile-hero__body">
            <div className="individual-profile-hero__avatar">{initial}</div>
            <div>
              <h2>{displayName}</h2>
              <p>{profile?.headline || "Contributor"}</p>
              <div className="individual-profile-hero__meta">
                {location && <span><MapPin size={14} /> {location}</span>}
                {availability && (
                  <span className="ui-badge ui-badge--accepted">
                    <Zap size={12} /> {availability}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Live engagement stats */}
        {stats.length > 0 && (
          <section className="stat-band" aria-label="Engagement summary">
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
              <div className="dashboard__section-title">About</div>
              <p className="settings-panel__section-desc">{profile?.bio || "No bio added yet."}</p>
            </div>
          </section>

          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Links & portfolio</div>
              <div className="individual-profile-links">
                {profile?.linkedin_url
                  ? <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer"><Linkedin size={16} /> LinkedIn</a>
                  : <span style={{ opacity: 0.4 }}><Linkedin size={16} /> LinkedIn not set</span>}
                {profile?.portfolio_url
                  ? <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer"><Globe2 size={16} /> Portfolio</a>
                  : <span style={{ opacity: 0.4 }}><Globe2 size={16} /> Portfolio not set</span>}
              </div>
            </div>
          </section>
        </div>

        <section className="settings-panel">
          <div className="settings-panel__section">
            <div className="dashboard__section-title">Skills & expertise</div>
            <p className="settings-panel__section-desc">
              Skills help match you to the right proposals and projects. Add them in your profile settings.
            </p>
            <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className="ui-badge" style={{ opacity: 0.5 }}>
                <Star size={12} /> No skills added yet
              </span>
            </div>
            <Link to="/settings" className="btn btn--ghost btn--sm" style={{ marginTop: 14, display: "inline-flex" }}>
              Add skills in settings →
            </Link>
          </div>
        </section>

        <section className="settings-panel">
          <div className="settings-panel__section">
            <div className="dashboard__section-title">Contribution activity</div>
            <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }}>
              <Link to="/issues/upvotes" className="btn btn--ghost btn--sm">View upvoted proposals</Link>
              <Link to="/issues/contributing" className="btn btn--ghost btn--sm">View contribution interests</Link>
            </div>
          </div>
        </section>
      </div>
    </ProtectedAppShell>
  );
}
