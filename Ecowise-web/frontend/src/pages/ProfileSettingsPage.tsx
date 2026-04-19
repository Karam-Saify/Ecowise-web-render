import { type FormEvent, useEffect, useState } from "react";
import { Bell, Lock, Settings, Shield, User } from "lucide-react";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import { useAuth } from "../auth/AuthContext";
import { getRoleFlags } from "../lib/roles";
import {
  getMyProfile,
  updateIndividualProfile,
  updateOrganizationProfile,
  updateGovernmentProfile,
  type IndividualProfile,
  type OrganizationProfile,
  type GovernmentProfile,
} from "../api/profile";
import { updateAccountSettings } from "../api/auth";

function AccountTab() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimEmail = email.trim();
    const trimPhone = phone.trim();
    if (!trimEmail && !trimPhone) {
      setMsg({ text: "Enter at least one field to update.", ok: false });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      await updateAccountSettings({
        ...(trimEmail ? { email: trimEmail } : {}),
        ...(trimPhone ? { phone_number: trimPhone } : {}),
      });
      setMsg({ text: "Account details updated.", ok: true });
      setEmail("");
      setPhone("");
    } catch (err) {
      setMsg({ text: err instanceof Error ? err.message : "Update failed.", ok: false });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="auth-form__fields" style={{ marginTop: 16 }}>
      <p className="settings-panel__section-desc">
        Update your login email or phone number. Leave a field blank to keep it unchanged.
      </p>
      {msg && (
        <p style={{ fontSize: 13, color: msg.ok ? "var(--color-success,#2ecc71)" : "var(--color-error,#e74c3c)" }}>
          {msg.text}
        </p>
      )}
      <div className="field">
        <label className="field__label">New email address</label>
        <input
          className="input"
          type="email"
          placeholder="Leave blank to keep current"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
      </div>
      <div className="field">
        <label className="field__label">New phone number</label>
        <input
          className="input"
          type="tel"
          placeholder="Leave blank to keep current"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoComplete="tel"
        />
      </div>
      <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
        {busy ? "Saving…" : "Update account"}
      </button>
    </form>
  );
}

function SecurityTab() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!current || !next) {
      setMsg({ text: "Current and new password are required.", ok: false });
      return;
    }
    if (next !== confirm) {
      setMsg({ text: "New passwords do not match.", ok: false });
      return;
    }
    if (next.length < 8) {
      setMsg({ text: "New password must be at least 8 characters.", ok: false });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      await updateAccountSettings({ current_password: current, new_password: next });
      setMsg({ text: "Password changed successfully.", ok: true });
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      setMsg({ text: err instanceof Error ? err.message : "Password change failed.", ok: false });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="auth-form__fields" style={{ marginTop: 16 }}>
      <p className="settings-panel__section-desc">
        Change your account password. You must provide your current password to confirm the change.
      </p>
      {msg && (
        <p style={{ fontSize: 13, color: msg.ok ? "var(--color-success,#2ecc71)" : "var(--color-error,#e74c3c)" }}>
          {msg.text}
        </p>
      )}
      <div className="field">
        <label className="field__label field__label--req">Current password</label>
        <input
          className="input"
          type="password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          autoComplete="current-password"
          required
        />
      </div>
      <div className="field">
        <label className="field__label field__label--req">New password</label>
        <input
          className="input"
          type="password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
        />
      </div>
      <div className="field">
        <label className="field__label field__label--req">Confirm new password</label>
        <input
          className="input"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          required
        />
      </div>
      <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
        {busy ? "Changing…" : "Change password"}
      </button>
    </form>
  );
}

const NOTIF_PREFS_KEY = "ecowise:notif-prefs";

type NotifPrefs = {
  messages: boolean;
  proposals: boolean;
  projectUpdates: boolean;
  systemAlerts: boolean;
};

const DEFAULT_PREFS: NotifPrefs = {
  messages: true,
  proposals: true,
  projectUpdates: true,
  systemAlerts: true,
};

function NotificationsTab() {
  const [prefs, setPrefs] = useState<NotifPrefs>(() => {
    try {
      const stored = localStorage.getItem(NOTIF_PREFS_KEY);
      return stored ? (JSON.parse(stored) as NotifPrefs) : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });
  const [saved, setSaved] = useState(false);

  function toggle(key: keyof NotifPrefs) {
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
    setSaved(false);
  }

  function save() {
    try { localStorage.setItem(NOTIF_PREFS_KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
    setSaved(true);
  }

  const rows: { key: keyof NotifPrefs; label: string; desc: string }[] = [
    { key: "messages", label: "New messages", desc: "Notify when you receive a new conversation message." },
    { key: "proposals", label: "Proposal activity", desc: "Notify when a proposal you submitted is accepted, rejected, or upvoted." },
    { key: "projectUpdates", label: "Project updates", desc: "Notify when a project you are involved in has milestone or task changes." },
    { key: "systemAlerts", label: "System alerts", desc: "Important platform announcements and account security notices." },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 16 }}>
      <p className="settings-panel__section-desc">
        Choose which events trigger a notification badge in your workspace. Preferences are stored locally.
      </p>
      {rows.map(({ key, label, desc }) => (
        <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, padding: "12px 0", borderBottom: "1px solid var(--clr-border, #e5e7eb)" }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: "0.875rem" }}>{label}</div>
            <div className="settings-panel__section-desc" style={{ marginTop: 2 }}>{desc}</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={prefs[key]}
            onClick={() => toggle(key)}
            style={{
              flexShrink: 0,
              width: 44,
              height: 24,
              borderRadius: 12,
              border: "none",
              cursor: "pointer",
              background: prefs[key] ? "var(--clr-primary, #16a34a)" : "var(--clr-border, #d1d5db)",
              position: "relative",
              transition: "background 0.2s",
            }}
          >
            <span style={{
              position: "absolute",
              top: 3,
              left: prefs[key] ? 23 : 3,
              width: 18,
              height: 18,
              borderRadius: "50%",
              background: "#fff",
              transition: "left 0.2s",
              display: "block",
            }} />
          </button>
        </div>
      ))}
      {saved && <p style={{ fontSize: 13, color: "var(--color-success, #16a34a)" }}>Preferences saved.</p>}
      <div>
        <button className="btn btn--primary btn--sm" onClick={save}>Save preferences</button>
      </div>
    </div>
  );
}

const TABS = [
  { id: "profile", label: "Profile", icon: <User size={16} /> },
  { id: "account", label: "Account", icon: <Settings size={16} /> },
  { id: "security", label: "Security", icon: <Shield size={16} /> },
  { id: "notifications", label: "Notifications", icon: <Bell size={16} /> },
  { id: "team", label: "Team", icon: <Lock size={16} /> }
] as const;

export function ProfileSettingsPage() {
  const { user } = useAuth();
  const roles = getRoleFlags(user.roles);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["id"]>("profile");
  const [profile, setProfile] = useState<IndividualProfile | OrganizationProfile | GovernmentProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getMyProfile(controller.signal)
      .then((data) => setProfile(data.profile as IndividualProfile | OrganizationProfile | GovernmentProfile))
      .catch(() => { /* keep defaults */ });
    return () => controller.abort();
  }, []);

  const getDisplayName = () => {
    if (!profile) return "Ecowise User";
    if (roles.individual) {
      const p = profile as IndividualProfile;
      return `${p.first_name} ${p.last_name}`.trim() || "Ecowise User";
    }
    if (roles.organization) return (profile as OrganizationProfile).organization_name || "Organization";
    if (roles.government) return (profile as GovernmentProfile).entity_name || "Government Entity";
    return "Ecowise User";
  };

  const getBio = () => {
    if (!profile) return "";
    if (roles.individual) return (profile as IndividualProfile).bio || "";
    if (roles.organization) return (profile as OrganizationProfile).mission || "";
    if (roles.government) return (profile as GovernmentProfile).department_name || "";
    return "";
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      if (roles.individual) await updateIndividualProfile(profile as IndividualProfile);
      else if (roles.organization) await updateOrganizationProfile(profile as OrganizationProfile);
      else if (roles.government) await updateGovernmentProfile(profile as GovernmentProfile);
      setSaveMsg("Changes saved.");
    } catch (e) {
      setSaveMsg("Save failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const updateField = (key: string, value: string) => {
    setProfile((prev) => prev ? { ...prev, [key]: value } : prev);
  };

  return (
    <ProtectedAppShell
      eyebrow="Workspace"
      title="Profile & settings"
      subtitle="Manage your public profile, account preferences, security, and notification behavior."
      actions={
        <>
          <button className="btn btn--ghost btn--sm" onClick={() => setSaveMsg(null)}>Cancel</button>
          <button className="btn btn--primary btn--sm" onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </>
      }
    >
      <div className="settings-grid">
        <nav className="settings-nav" aria-label="Settings navigation">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`settings-nav__item${activeTab === tab.id ? " settings-nav__item--active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <section className="profile-card">
            <div className="profile-card__avatar">{getDisplayName().charAt(0).toUpperCase()}</div>
            <div className="profile-card__name">{getDisplayName()}</div>
            <div className="profile-card__role">Role-aware workspace account</div>
            <p className="profile-card__bio">{getBio() || "Public profile preview for the shared workspace."}</p>
          </section>

          {saveMsg && (
            <p style={{ color: saveMsg.startsWith("Save failed") ? "var(--color-error, #e74c3c)" : "var(--color-success, #2ecc71)", fontSize: 14 }}>
              {saveMsg}
            </p>
          )}

          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="settings-panel__section-title">{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</div>

              {activeTab === "profile" && (
                <div className="auth-form__fields">
                  {roles.individual && (
                    <>
                      <div className="auth-form__row">
                        <div className="field">
                          <label className="field__label">First name</label>
                          <input className="input" value={(profile as IndividualProfile)?.first_name || ""} onChange={(e) => updateField("first_name", e.target.value)} />
                        </div>
                        <div className="field">
                          <label className="field__label">Last name</label>
                          <input className="input" value={(profile as IndividualProfile)?.last_name || ""} onChange={(e) => updateField("last_name", e.target.value)} />
                        </div>
                      </div>
                      <div className="field">
                        <label className="field__label">Headline</label>
                        <input className="input" value={(profile as IndividualProfile)?.headline || ""} onChange={(e) => updateField("headline", e.target.value)} />
                      </div>
                      <div className="field">
                        <label className="field__label">Bio</label>
                        <textarea className="input" rows={4} value={(profile as IndividualProfile)?.bio || ""} onChange={(e) => updateField("bio", e.target.value)} />
                      </div>
                      <div className="auth-form__row">
                        <div className="field">
                          <label className="field__label">Country</label>
                          <input className="input" value={(profile as IndividualProfile)?.country || ""} onChange={(e) => updateField("country", e.target.value)} />
                        </div>
                        <div className="field">
                          <label className="field__label">City</label>
                          <input className="input" value={(profile as IndividualProfile)?.city || ""} onChange={(e) => updateField("city", e.target.value)} />
                        </div>
                      </div>
                      <div className="auth-form__row">
                        <div className="field">
                          <label className="field__label">LinkedIn URL</label>
                          <input className="input" value={(profile as IndividualProfile)?.linkedin_url || ""} onChange={(e) => updateField("linkedin_url", e.target.value)} />
                        </div>
                        <div className="field">
                          <label className="field__label">Portfolio URL</label>
                          <input className="input" value={(profile as IndividualProfile)?.portfolio_url || ""} onChange={(e) => updateField("portfolio_url", e.target.value)} />
                        </div>
                      </div>
                    </>
                  )}

                  {roles.organization && (
                    <>
                      <div className="field">
                        <label className="field__label">Organization name</label>
                        <input className="input" value={(profile as OrganizationProfile)?.organization_name || ""} onChange={(e) => updateField("organization_name", e.target.value)} />
                      </div>
                      <div className="field">
                        <label className="field__label">Mission</label>
                        <textarea className="input" rows={4} value={(profile as OrganizationProfile)?.mission || ""} onChange={(e) => updateField("mission", e.target.value)} />
                      </div>
                      <div className="auth-form__row">
                        <div className="field">
                          <label className="field__label">Country</label>
                          <input className="input" value={(profile as OrganizationProfile)?.country || ""} onChange={(e) => updateField("country", e.target.value)} />
                        </div>
                        <div className="field">
                          <label className="field__label">City</label>
                          <input className="input" value={(profile as OrganizationProfile)?.city || ""} onChange={(e) => updateField("city", e.target.value)} />
                        </div>
                      </div>
                      <div className="field">
                        <label className="field__label">Website URL</label>
                        <input className="input" value={(profile as OrganizationProfile)?.website_url || ""} onChange={(e) => updateField("website_url", e.target.value)} />
                      </div>
                    </>
                  )}

                  {roles.government && (
                    <>
                      <div className="field">
                        <label className="field__label">Entity name</label>
                        <input className="input" value={(profile as GovernmentProfile)?.entity_name || ""} onChange={(e) => updateField("entity_name", e.target.value)} />
                      </div>
                      <div className="auth-form__row">
                        <div className="field">
                          <label className="field__label">Jurisdiction country</label>
                          <input className="input" value={(profile as GovernmentProfile)?.jurisdiction_country || ""} onChange={(e) => updateField("jurisdiction_country", e.target.value)} />
                        </div>
                        <div className="field">
                          <label className="field__label">Jurisdiction region</label>
                          <input className="input" value={(profile as GovernmentProfile)?.jurisdiction_region || ""} onChange={(e) => updateField("jurisdiction_region", e.target.value)} />
                        </div>
                      </div>
                      <div className="auth-form__row">
                        <div className="field">
                          <label className="field__label">Department</label>
                          <input className="input" value={(profile as GovernmentProfile)?.department_name || ""} onChange={(e) => updateField("department_name", e.target.value)} />
                        </div>
                        <div className="field">
                          <label className="field__label">Government level</label>
                          <input className="input" value={(profile as GovernmentProfile)?.government_level || ""} onChange={(e) => updateField("government_level", e.target.value)} />
                        </div>
                      </div>
                      <div className="field">
                        <label className="field__label">Website URL</label>
                        <input className="input" value={(profile as GovernmentProfile)?.website_url || ""} onChange={(e) => updateField("website_url", e.target.value)} />
                      </div>
                    </>
                  )}
                </div>
              )}

              {activeTab === "account" && (
                <AccountTab />
              )}

              {activeTab === "security" && (
                <SecurityTab />
              )}

              {activeTab === "notifications" && (
                <NotificationsTab />
              )}

              {activeTab === "team" && (
                <div className="settings-panel__section-desc" style={{ marginTop: 16 }}>
                  Team collaboration features are in development and will appear here.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </ProtectedAppShell>
  );
}
