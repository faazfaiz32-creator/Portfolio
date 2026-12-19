import React, { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw, Save, Send } from "lucide-react";
import { adminApi } from "./adminApi";
import ResumeSheet from "../components/ResumeSheet";

export default function ResumeManager({
  content,
  onReload,
  notify,
}) {
  const resumeSingleton = content?.singletons?.resume_config;
  const [cfg, setCfg] = useState(resumeSingleton?.draft || {});
  const [previewMode, setPreviewMode] = useState("draft");
  const [previewData, setPreviewData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCfg(resumeSingleton?.draft || {});
  }, [resumeSingleton]);

  const loadPreview = useCallback(async (mode) => {
    try {
      const data = await adminApi.getResumePreview(mode);
      setPreviewData(data);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadPreview(previewMode);
  }, [loadPreview, previewMode, content]);

  const handleSaveConfig = async (publish) => {
    setSaving(true);
    try {
      await adminApi.saveSingleton("resume_config", cfg, publish);
      await onReload(publish);
      await loadPreview(previewMode);
      notify(publish ? "Resume settings published." : "Resume settings draft saved.");
    } catch (err) {
      notify(err.message || "Failed to save resume settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleItemInResume = async (item) => {
    try {
      const nextDraft = {
        ...item.draft,
        includeInResume: item.draft.includeInResume === false,
      };
      await adminApi.updateItem(item.id, nextDraft, item.isPublished);
      await onReload(item.isPublished);
      await loadPreview(previewMode);
      notify("Updated resume inclusion.");
    } catch (err) {
      notify(err.message || "Failed to update item.", "error");
    }
  };

  const skills = content?.items?.skill || [];
  const projects = content?.items?.project || [];
  const education = content?.items?.education || [];
  const experience = content?.items?.experience || [];
  const certifications = content?.items?.certification || [];

  return (
    <div className="admin-stack">
      <div className="admin-toolbar">
        <div>
          <h2 className="admin-section-heading">Resume Management &amp; ATS Preview</h2>
          <p className="admin-card-sub">
            Choose which skills, projects, and sections appear in your ATS-friendly A4
            PDF resume and preview the output before publishing.
          </p>
        </div>

        <div className="admin-btn-group">
          <a
            href={`/api/admin/resume/pdf?mode=${previewMode}`}
            download
            className="btn btn--outline btn--sm"
          >
            <Download size={14} aria-hidden="true" />
            <span>Download {previewMode === "draft" ? "Draft" : "Published"} PDF</span>
          </a>
          <a href="/api/resume/pdf" download className="btn btn--primary btn--sm">
            <Download size={14} aria-hidden="true" />
            <span>Download Public CV</span>
          </a>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-card-header">
          <div className="admin-card-title-row">
            <h3>Resume Content &amp; Contact Settings</h3>
            {resumeSingleton?.hasUnpublishedChanges ? (
              <span className="admin-badge admin-badge--draft">UNPUBLISHED DRAFT</span>
            ) : (
              <span className="admin-badge admin-badge--live">PUBLISHED</span>
            )}
          </div>

          <div className="admin-btn-group">
            <button
              type="button"
              className="btn btn--outline btn--sm"
              disabled={saving}
              onClick={() => handleSaveConfig(false)}
            >
              <Save size={14} aria-hidden="true" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={saving}
              onClick={() => handleSaveConfig(true)}
            >
              <Send size={14} aria-hidden="true" />
              <span>Publish Resume Settings</span>
            </button>
          </div>
        </div>

        <div className="admin-grid-2">
          <label className="admin-field">
            <span>Target Role Title (defaults to Profile Role)</span>
            <input
              type="text"
              value={cfg.targetRole || ""}
              onChange={(e) => setCfg({ ...cfg, targetRole: e.target.value })}
              placeholder="Full Stack Developer"
            />
          </label>
          <label className="admin-field">
            <span>Professional Summary Override (optional)</span>
            <textarea
              rows={2}
              value={cfg.summaryOverride || ""}
              onChange={(e) => setCfg({ ...cfg, summaryOverride: e.target.value })}
              placeholder="Leave blank to automatically use your Profile positioning bio..."
            />
          </label>
        </div>

        <div className="admin-resume-toggles">
          <div>
            <h4>Contact Details in Header</h4>
            <div className="admin-checkbox-grid">
              {[
                ["showEmail", "Email"],
                ["showLocation", "Location"],
                ["showPhone", "Phone"],
                ["showGithub", "GitHub"],
                ["showLinkedin", "LinkedIn"],
                ["showWebsite", "Website"],
                ["showAvailability", "Availability Status"],
              ].map(([key, label]) => (
                <label className="admin-checkbox" key={key}>
                  <input
                    type="checkbox"
                    checked={Boolean(cfg[key])}
                    onChange={(e) => setCfg({ ...cfg, [key]: e.target.checked })}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <h4>Resume Sections</h4>
            <div className="admin-checkbox-grid">
              {[
                ["includeSummary", "Summary"],
                ["includeSkills", "Technical Skills"],
                ["includeExperience", "Experience"],
                ["includeProjects", "Projects"],
                ["includeEducation", "Education"],
                ["includeCertifications", "Certifications"],
              ].map(([key, label]) => (
                <label className="admin-checkbox" key={key}>
                  <input
                    type="checkbox"
                    checked={cfg[key] !== false}
                    onChange={(e) => setCfg({ ...cfg, [key]: e.target.checked })}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Per-item inclusion selector */}
      <section className="admin-card">
        <h3>Select Projects &amp; Skills for Resume</h3>
        <p className="admin-card-sub" style={{ marginBottom: "1rem" }}>
          Toggle individual items to include or exclude them from your CV without
          removing them from your portfolio.
        </p>

        <div className="admin-grid-2">
          <div>
            <h4 className="admin-mini-heading">Skills ({skills.length})</h4>
            <div className="admin-pick-list">
              {skills.map((item) => (
                <label className="admin-checkbox" key={item.id}>
                  <input
                    type="checkbox"
                    checked={item.draft.includeInResume !== false}
                    onChange={() => toggleItemInResume(item)}
                  />
                  <span>
                    {item.draft.name}{" "}
                    <small style={{ color: "var(--text-muted)" }}>
                      ({item.draft.category})
                    </small>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <h4 className="admin-mini-heading">Projects ({projects.length})</h4>
            <div className="admin-pick-list">
              {projects.map((item) => (
                <label className="admin-checkbox" key={item.id}>
                  <input
                    type="checkbox"
                    checked={item.draft.includeInResume !== false}
                    onChange={() => toggleItemInResume(item)}
                  />
                  <span>
                    {item.draft.name}{" "}
                    <small style={{ color: "var(--text-muted)" }}>
                      ({item.isPublished ? "Published" : "Draft"})
                    </small>
                  </span>
                </label>
              ))}
            </div>

            {(experience.length > 0 || education.length > 0 || certifications.length > 0) && (
              <>
                <h4 className="admin-mini-heading" style={{ marginTop: "1rem" }}>
                  Experience, Education &amp; Certifications
                </h4>
                <div className="admin-pick-list">
                  {[...experience, ...education, ...certifications].map((item) => (
                    <label className="admin-checkbox" key={item.id}>
                      <input
                        type="checkbox"
                        checked={item.draft.includeInResume !== false}
                        onChange={() => toggleItemInResume(item)}
                      />
                      <span>{item.draft.title || item.draft.role}</span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Live ATS Preview */}
      <section className="admin-card">
        <div className="admin-card-header">
          <div>
            <h3>Live ATS Resume Preview</h3>
            <p className="admin-card-sub">
              Single-column A4 layout matching the downloadable PDF.
            </p>
          </div>
          <div className="admin-btn-group">
            <div className="filter-tabs">
              <button
                type="button"
                className={`filter-tab ${previewMode === "draft" ? "is-active" : ""}`}
                onClick={() => setPreviewMode("draft")}
              >
                Draft Preview
              </button>
              <button
                type="button"
                className={`filter-tab ${previewMode === "published" ? "is-active" : ""}`}
                onClick={() => setPreviewMode("published")}
              >
                Published Live
              </button>
            </div>
            <button
              type="button"
              className="admin-icon-btn"
              onClick={() => loadPreview(previewMode)}
              aria-label="Refresh preview"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        <div className="admin-resume-preview-frame">
          <ResumeSheet resumeData={previewData} />
        </div>
      </section>
    </div>
  );
}
