import React, { useEffect, useState } from "react";
import { Plus, RotateCcw, Save, Send, Trash2, Upload } from "lucide-react";
import { adminApi } from "./adminApi";

export default function ProfileAboutEditor({
  profileSingleton,
  aboutSingleton,
  onReload,
  notify,
  onConfirmAction,
}) {
  const [profile, setProfile] = useState(profileSingleton?.draft || {});
  const [about, setAbout] = useState(aboutSingleton?.draft || {});
  const [headlineText, setHeadlineText] = useState("");
  const [paragraphsText, setParagraphsText] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAbout, setSavingAbout] = useState(false);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);

  useEffect(() => {
    const p = profileSingleton?.draft || {};
    setProfile(p);
    setHeadlineText(Array.isArray(p.headlineLines) ? p.headlineLines.join("\n") : "");
  }, [profileSingleton]);

  useEffect(() => {
    const a = aboutSingleton?.draft || {};
    setAbout(a);
    setParagraphsText(Array.isArray(a.paragraphs) ? a.paragraphs.join("\n\n") : "");
  }, [aboutSingleton]);

  const handlePortraitUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPortrait(true);
    try {
      const { url } = await adminApi.uploadImage(file);
      setProfile((prev) => ({
        ...prev,
        portrait: { ...(prev.portrait || {}), src: url },
      }));
      notify("Portrait uploaded. Save or Publish to apply.");
    } catch (err) {
      notify(err.message || "Portrait upload failed.", "error");
    } finally {
      setUploadingPortrait(false);
      e.target.value = "";
    }
  };

  const handleSaveProfile = async (publish) => {
    setSavingProfile(true);
    try {
      const payload = {
        ...profile,
        headlineLines: headlineText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
      };
      await adminApi.saveSingleton("profile", payload, publish);
      await onReload(publish);
      notify(publish ? "Profile published to live portfolio." : "Profile draft saved.");
    } catch (err) {
      notify(err.message || "Failed to save profile.", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveAbout = async (publish) => {
    setSavingAbout(true);
    try {
      const payload = {
        ...about,
        paragraphs: paragraphsText
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
      };
      await adminApi.saveSingleton("about", payload, publish);
      await onReload(publish);
      notify(publish ? "About section published." : "About section draft saved.");
    } catch (err) {
      notify(err.message || "Failed to save About section.", "error");
    } finally {
      setSavingAbout(false);
    }
  };

  const updatePillar = (idx, field, value) => {
    setAbout((prev) => {
      const next = [...(prev.pillars || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, pillars: next };
    });
  };

  const addPillar = () => {
    setAbout((prev) => {
      const next = [...(prev.pillars || [])];
      next.push({
        index: String(next.length + 1).padStart(2, "0"),
        label: "",
        detail: "",
      });
      return { ...prev, pillars: next };
    });
  };

  const removePillar = (idx) => {
    setAbout((prev) => ({
      ...prev,
      pillars: (prev.pillars || []).filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="admin-stack">
      {/* PROFILE CARD */}
      <section className="admin-card">
        <div className="admin-card-header">
          <div>
            <div className="admin-card-title-row">
              <h2>Profile &amp; Hero Identity</h2>
              {profileSingleton?.hasUnpublishedChanges ? (
                <span className="admin-badge admin-badge--draft">UNPUBLISHED DRAFT</span>
              ) : (
                <span className="admin-badge admin-badge--live">PUBLISHED</span>
              )}
            </div>
            <p className="admin-card-sub">
              Controls hero copy, contact details, portrait, and resume header.
            </p>
          </div>
          <div className="admin-btn-group">
            {profileSingleton?.hasUnpublishedChanges && profileSingleton?.published && (
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() =>
                  onConfirmAction({
                    title: "Discard Profile Draft?",
                    message: "Revert profile edits back to the currently published version?",
                    confirmLabel: "Discard Draft",
                    onConfirm: async () => {
                      await adminApi.discardSingleton("profile");
                      await onReload(false);
                      notify("Profile draft discarded.");
                    },
                  })
                }
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Discard Draft</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn--outline btn--sm"
              disabled={savingProfile}
              onClick={() => handleSaveProfile(false)}
            >
              <Save size={14} aria-hidden="true" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={savingProfile}
              onClick={() => handleSaveProfile(true)}
            >
              <Send size={14} aria-hidden="true" />
              <span>Publish Profile</span>
            </button>
          </div>
        </div>

        <div className="admin-grid-2">
          <label className="admin-field">
            <span>Full Name *</span>
            <input
              type="text"
              value={profile.name || ""}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>Role / Title *</span>
            <input
              type="text"
              value={profile.role || ""}
              onChange={(e) => setProfile({ ...profile, role: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>Availability Status</span>
            <input
              type="text"
              value={profile.availability || ""}
              onChange={(e) => setProfile({ ...profile, availability: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>Location</span>
            <input
              type="text"
              value={profile.location || ""}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>Email *</span>
            <input
              type="email"
              value={profile.email || ""}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>Phone (Optional, for CV)</span>
            <input
              type="text"
              value={profile.phone || ""}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="+91 ..."
            />
          </label>
          <label className="admin-field">
            <span>GitHub URL</span>
            <input
              type="url"
              value={profile.githubUrl || ""}
              onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>GitHub Handle</span>
            <input
              type="text"
              value={profile.githubHandle || ""}
              onChange={(e) => setProfile({ ...profile, githubHandle: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>LinkedIn URL</span>
            <input
              type="url"
              value={profile.linkedinUrl || ""}
              onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>LinkedIn Handle</span>
            <input
              type="text"
              value={profile.linkedinHandle || ""}
              onChange={(e) => setProfile({ ...profile, linkedinHandle: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>Website URL (Optional)</span>
            <input
              type="url"
              value={profile.websiteUrl || ""}
              onChange={(e) => setProfile({ ...profile, websiteUrl: e.target.value })}
              placeholder="https://..."
            />
          </label>
          <div className="admin-field">
            <span>Portrait Image</span>
            <div className="admin-upload-row">
              {profile.portrait?.src && (
                <img
                  src={profile.portrait.src}
                  alt="Portrait preview"
                  className="admin-thumb"
                />
              )}
              <label className="btn btn--outline btn--sm" style={{ cursor: "pointer" }}>
                <Upload size={14} aria-hidden="true" />
                <span>{uploadingPortrait ? "Uploading..." : "Upload Portrait"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePortraitUpload}
                  hidden
                />
              </label>
            </div>
          </div>
        </div>

        <div className="admin-grid-2" style={{ marginTop: "1rem" }}>
          <label className="admin-field">
            <span>Hero Headline Lines (one per line)</span>
            <textarea
              rows={4}
              value={headlineText}
              onChange={(e) => setHeadlineText(e.target.value)}
            />
          </label>
          <label className="admin-field">
            <span>Positioning / Bio Summary</span>
            <textarea
              rows={4}
              value={profile.positioning || ""}
              onChange={(e) => setProfile({ ...profile, positioning: e.target.value })}
            />
          </label>
        </div>
      </section>

      {/* ABOUT CARD */}
      <section className="admin-card">
        <div className="admin-card-header">
          <div>
            <div className="admin-card-title-row">
              <h2>About Section &amp; Engineering Pillars</h2>
              {aboutSingleton?.hasUnpublishedChanges ? (
                <span className="admin-badge admin-badge--draft">UNPUBLISHED DRAFT</span>
              ) : (
                <span className="admin-badge admin-badge--live">PUBLISHED</span>
              )}
            </div>
            <p className="admin-card-sub">
              Displayed in the warm ivory About section on the public portfolio.
            </p>
          </div>
          <div className="admin-btn-group">
            {aboutSingleton?.hasUnpublishedChanges && aboutSingleton?.published && (
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() =>
                  onConfirmAction({
                    title: "Discard About Draft?",
                    message: "Revert About section edits back to the published version?",
                    confirmLabel: "Discard Draft",
                    onConfirm: async () => {
                      await adminApi.discardSingleton("about");
                      await onReload(false);
                      notify("About draft discarded.");
                    },
                  })
                }
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Discard Draft</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn--outline btn--sm"
              disabled={savingAbout}
              onClick={() => handleSaveAbout(false)}
            >
              <Save size={14} aria-hidden="true" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={savingAbout}
              onClick={() => handleSaveAbout(true)}
            >
              <Send size={14} aria-hidden="true" />
              <span>Publish About</span>
            </button>
          </div>
        </div>

        <div className="admin-grid-2">
          <label className="admin-field">
            <span>Section Kicker</span>
            <input
              type="text"
              value={about.kicker || ""}
              onChange={(e) => setAbout({ ...about, kicker: e.target.value })}
            />
          </label>
          <label className="admin-field">
            <span>Main Headline *</span>
            <input
              type="text"
              value={about.headline || ""}
              onChange={(e) => setAbout({ ...about, headline: e.target.value })}
            />
          </label>
        </div>

        <label className="admin-field" style={{ marginTop: "1rem" }}>
          <span>Lead Statement</span>
          <textarea
            rows={2}
            value={about.lead || ""}
            onChange={(e) => setAbout({ ...about, lead: e.target.value })}
          />
        </label>

        <label className="admin-field" style={{ marginTop: "1rem" }}>
          <span>Body Paragraphs (separate paragraphs with a blank line)</span>
          <textarea
            rows={5}
            value={paragraphsText}
            onChange={(e) => setParagraphsText(e.target.value)}
          />
        </label>

        <div style={{ marginTop: "1.25rem" }}>
          <div className="admin-subheader">
            <span>Engineering Pillars</span>
            <button type="button" className="btn btn--outline btn--sm" onClick={addPillar}>
              <Plus size={14} aria-hidden="true" />
              <span>Add Pillar</span>
            </button>
          </div>

          <div className="admin-pillars-list">
            {(about.pillars || []).map((pillar, idx) => (
              <div className="admin-subcard" key={idx}>
                <div className="admin-pillar-grid">
                  <input
                    type="text"
                    value={pillar.index || ""}
                    onChange={(e) => updatePillar(idx, "index", e.target.value)}
                    placeholder="01"
                    aria-label="Pillar index"
                  />
                  <input
                    type="text"
                    value={pillar.label || ""}
                    onChange={(e) => updatePillar(idx, "label", e.target.value)}
                    placeholder="PILLAR TITLE"
                    aria-label="Pillar label"
                  />
                  <button
                    type="button"
                    className="admin-icon-btn admin-icon-btn--danger"
                    onClick={() => removePillar(idx)}
                    aria-label="Remove pillar"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={pillar.detail || ""}
                  onChange={(e) => updatePillar(idx, "detail", e.target.value)}
                  placeholder="Pillar description"
                  style={{ marginTop: "0.5rem" }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
