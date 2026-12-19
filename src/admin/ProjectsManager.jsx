import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Edit3,
  EyeOff,
  Plus,
  RotateCcw,
  Save,
  Send,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { adminApi } from "./adminApi";

function slugifyLocal(val) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const EMPTY_PROJECT = {
  name: "",
  slug: "",
  category: "FULL-STACK WEB APP",
  status: "Featured Build",
  isFeatured: true,
  year: String(new Date().getFullYear()),
  summary: "",
  purpose: "",
  problem: "",
  contribution: "",
  stackText: "",
  featuresText: "",
  githubUrl: "",
  liveUrl: "",
  imageUrl: "",
  previewType: "custom",
  includeInResume: true,
  overview: "",
  process: "",
  architecture: "",
  challengesText: "",
  solutionsText: "",
  outcome: "",
};

export default function ProjectsManager({
  items = [],
  onReload,
  notify,
  onConfirmAction,
}) {
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [showCaseFields, setShowCaseFields] = useState(false);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setSlugTouched(false);
    setShowCaseFields(false);
    setForm(EMPTY_PROJECT);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    const d = item.draft;
    const cs = d.caseStudy || {};
    setEditingId(item.id);
    setSlugTouched(true);
    setShowCaseFields(false);
    setForm({
      name: d.name || "",
      slug: d.slug || "",
      category: d.category || "WEB APPLICATION",
      status: d.status || "Project",
      isFeatured: Boolean(d.isFeatured),
      year: d.year || "",
      summary: d.summary || "",
      purpose: d.purpose || "",
      problem: d.problem || "",
      contribution: d.contribution || "",
      stackText: Array.isArray(d.stack) ? d.stack.join(", ") : "",
      featuresText: Array.isArray(d.features) ? d.features.join("\n") : "",
      githubUrl: d.githubUrl || "",
      liveUrl: d.liveUrl || "",
      imageUrl: d.imageUrl || "",
      previewType: d.previewType || "custom",
      includeInResume: d.includeInResume !== false,
      overview: cs.overview || "",
      process: cs.process || "",
      architecture: cs.architecture || "",
      challengesText: Array.isArray(cs.challenges) ? cs.challenges.join("\n") : "",
      solutionsText: Array.isArray(cs.solutions) ? cs.solutions.join("\n") : "",
      outcome: cs.outcome || "",
    });
    setFormOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await adminApi.uploadImage(file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
      notify("Project image uploaded.");
    } catch (err) {
      notify(err.message || "Image upload failed.", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (publish) => {
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug || slugifyLocal(form.name),
        category: form.category,
        status: form.status,
        isFeatured: form.isFeatured,
        year: form.year,
        summary: form.summary,
        purpose: form.purpose,
        problem: form.problem,
        contribution: form.contribution,
        stack: form.stackText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        features: form.featuresText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        githubUrl: form.githubUrl,
        liveUrl: form.liveUrl,
        imageUrl: form.imageUrl,
        previewType: form.previewType,
        includeInResume: form.includeInResume,
        caseStudy: {
          overview: form.overview || form.summary,
          process: form.process,
          architecture: form.architecture,
          challenges: form.challengesText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          solutions: form.solutionsText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          outcome: form.outcome,
        },
      };

      if (editingId) {
        await adminApi.updateItem(editingId, payload, publish);
      } else {
        await adminApi.createItem("project", payload, publish);
      }
      setFormOpen(false);
      await onReload(publish);
      notify(
        publish
          ? `Project "${payload.name}" published.`
          : `Project "${payload.name}" saved as draft.`
      );
    } catch (err) {
      notify(err.message || "Failed to save project.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const nextIds = items.map((i) => i.id);
    const [moved] = nextIds.splice(idx, 1);
    nextIds.splice(targetIdx, 0, moved);
    try {
      await adminApi.reorderItems("project", nextIds);
      await onReload(true);
    } catch (err) {
      notify(err.message || "Reorder failed.", "error");
    }
  };

  return (
    <div className="admin-stack">
      <div className="admin-toolbar">
        <div>
          <h2 className="admin-section-heading">Projects Management</h2>
          <p className="admin-card-sub">
            Manage project showcases, uploaded screenshots, case studies, and resume
            selection.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openNew}>
          <Plus size={16} aria-hidden="true" />
          <span>Add Project</span>
        </button>
      </div>

      {formOpen && (
        <section className="admin-card admin-card--highlight">
          <div className="admin-card-header">
            <h3>{editingId ? "Edit Project" : "New Project"}</h3>
            <button
              type="button"
              className="admin-icon-btn"
              onClick={() => setFormOpen(false)}
              aria-label="Close project form"
            >
              <X size={16} />
            </button>
          </div>

          <div className="admin-grid-2">
            <label className="admin-field">
              <span>Project Title *</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name: val,
                    slug: slugTouched ? prev.slug : slugifyLocal(val),
                  }));
                }}
                placeholder="e.g., Inventory API Platform"
              />
            </label>

            <label className="admin-field">
              <span>URL Slug *</span>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm({ ...form, slug: slugifyLocal(e.target.value) });
                }}
                placeholder="inventory-api-platform"
              />
            </label>

            <label className="admin-field">
              <span>Category</span>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="FULL-STACK WEB APP"
              />
            </label>

            <label className="admin-field">
              <span>Status Badge</span>
              <input
                type="text"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                placeholder="Featured Build"
              />
            </label>

            <label className="admin-field">
              <span>Technologies Used (comma-separated)</span>
              <input
                type="text"
                value={form.stackText}
                onChange={(e) => setForm({ ...form, stackText: e.target.value })}
                placeholder="React, Python, Django, Docker"
              />
            </label>

            <label className="admin-field">
              <span>Year / Label</span>
              <input
                type="text"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                placeholder="2026"
              />
            </label>

            <label className="admin-field">
              <span>GitHub URL</span>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                placeholder="https://github.com/..."
              />
            </label>

            <label className="admin-field">
              <span>Live Demo URL</span>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                placeholder="https://..."
              />
            </label>
          </div>

          <label className="admin-field" style={{ marginTop: "0.85rem" }}>
            <span>Project Description / Summary *</span>
            <textarea
              rows={3}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Clear summary of what this project does and why it matters..."
            />
          </label>

          <div className="admin-grid-2" style={{ marginTop: "0.85rem" }}>
            <label className="admin-field">
              <span>Problem Solved</span>
              <textarea
                rows={2}
                value={form.problem}
                onChange={(e) => setForm({ ...form, problem: e.target.value })}
              />
            </label>

            <label className="admin-field">
              <span>Your Contribution</span>
              <textarea
                rows={2}
                value={form.contribution}
                onChange={(e) => setForm({ ...form, contribution: e.target.value })}
              />
            </label>
          </div>

          <div className="admin-field" style={{ marginTop: "0.85rem" }}>
            <span>Project Image (PNG, JPEG, or WebP, max 5 MB)</span>
            <div className="admin-upload-row">
              {form.imageUrl && (
                <img
                  src={form.imageUrl}
                  alt="Project preview"
                  className="admin-thumb admin-thumb--wide"
                />
              )}
              <label className="btn btn--outline btn--sm" style={{ cursor: "pointer" }}>
                <Upload size={14} aria-hidden="true" />
                <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  hidden
                />
              </label>
              {form.imageUrl && (
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => setForm({ ...form, imageUrl: "" })}
                >
                  Remove Image
                </button>
              )}
            </div>
          </div>

          <div className="admin-checkbox-row" style={{ marginTop: "0.95rem" }}>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              <span>Featured Project</span>
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={form.includeInResume}
                onChange={(e) =>
                  setForm({ ...form, includeInResume: e.target.checked })
                }
              />
              <span>Include in ATS Resume / CV</span>
            </label>
          </div>

          <button
            type="button"
            className="admin-collapse-btn"
            onClick={() => setShowCaseFields((prev) => !prev)}
          >
            {showCaseFields ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            <span>
              {showCaseFields
                ? "Hide Detailed Case Study Fields"
                : "Edit Detailed Case Study Fields (Optional)"}
            </span>
          </button>

          {showCaseFields && (
            <div className="admin-case-drawer">
              <div className="admin-grid-2">
                <label className="admin-field">
                  <span>Key Features (one per line)</span>
                  <textarea
                    rows={3}
                    value={form.featuresText}
                    onChange={(e) =>
                      setForm({ ...form, featuresText: e.target.value })
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Case Study Overview</span>
                  <textarea
                    rows={3}
                    value={form.overview}
                    onChange={(e) => setForm({ ...form, overview: e.target.value })}
                  />
                </label>
                <label className="admin-field">
                  <span>Design &amp; Build Process</span>
                  <textarea
                    rows={3}
                    value={form.process}
                    onChange={(e) => setForm({ ...form, process: e.target.value })}
                  />
                </label>
                <label className="admin-field">
                  <span>Technical Architecture</span>
                  <textarea
                    rows={3}
                    value={form.architecture}
                    onChange={(e) =>
                      setForm({ ...form, architecture: e.target.value })
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Challenges (one per line)</span>
                  <textarea
                    rows={2}
                    value={form.challengesText}
                    onChange={(e) =>
                      setForm({ ...form, challengesText: e.target.value })
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Solutions (one per line)</span>
                  <textarea
                    rows={2}
                    value={form.solutionsText}
                    onChange={(e) =>
                      setForm({ ...form, solutionsText: e.target.value })
                    }
                  />
                </label>
              </div>
              <label className="admin-field" style={{ marginTop: "0.75rem" }}>
                <span>Outcome &amp; Takeaways</span>
                <textarea
                  rows={2}
                  value={form.outcome}
                  onChange={(e) => setForm({ ...form, outcome: e.target.value })}
                />
              </label>
            </div>
          )}

          <div className="admin-form-footer">
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              disabled={saving}
              onClick={() => handleSave(false)}
            >
              <Save size={14} aria-hidden="true" />
              <span>Save as Draft</span>
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={saving}
              onClick={() => handleSave(true)}
            >
              <Send size={14} aria-hidden="true" />
              <span>Save &amp; Publish</span>
            </button>
          </div>
        </section>
      )}

      <div className="admin-list">
        {items.map((item, idx) => {
          const d = item.draft;
          return (
            <div className="admin-list-row" key={item.id}>
              <div className="admin-order-col">
                <button
                  type="button"
                  className="admin-icon-btn"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  aria-label={`Move ${d.name} up`}
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  className="admin-icon-btn"
                  disabled={idx === items.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  aria-label={`Move ${d.name} down`}
                >
                  <ArrowDown size={14} />
                </button>
              </div>

              <div className="admin-row-main">
                <div className="admin-row-top">
                  <strong className="admin-row-title">{d.name}</strong>
                  {d.isFeatured && (
                    <span className="admin-badge admin-badge--featured">
                      <Star size={11} aria-hidden="true" />
                      <span>FEATURED</span>
                    </span>
                  )}
                  <span className="admin-badge admin-badge--cat">{d.category}</span>
                  {item.isPublished ? (
                    <span className="admin-badge admin-badge--live">
                      {item.hasUnpublishedChanges ? "LIVE (EDITS IN DRAFT)" : "PUBLISHED"}
                    </span>
                  ) : (
                    <span className="admin-badge admin-badge--draft">DRAFT</span>
                  )}
                </div>
                <p className="admin-row-desc">{d.summary}</p>
                {Array.isArray(d.stack) && d.stack.length > 0 && (
                  <div className="admin-mini-tags">
                    {d.stack.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="admin-row-actions">
                <button
                  type="button"
                  className="btn btn--outline btn--xs"
                  onClick={() => openEdit(item)}
                >
                  <Edit3 size={13} aria-hidden="true" />
                  <span>Edit</span>
                </button>

                {item.hasUnpublishedChanges && item.isPublished && (
                  <button
                    type="button"
                    className="btn btn--outline btn--xs"
                    onClick={async () => {
                      await adminApi.discardItem(item.id);
                      await onReload(false);
                      notify(`Discarded draft edits for "${d.name}".`);
                    }}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>Revert</span>
                  </button>
                )}

                {(!item.isPublished || item.hasUnpublishedChanges) && (
                  <button
                    type="button"
                    className="btn btn--primary btn--xs"
                    onClick={async () => {
                      await adminApi.publishItem(item.id);
                      await onReload(true);
                      notify(`Published "${d.name}".`);
                    }}
                  >
                    <Send size={13} aria-hidden="true" />
                    <span>Publish</span>
                  </button>
                )}

                {item.isPublished && (
                  <button
                    type="button"
                    className="btn btn--outline btn--xs"
                    onClick={() =>
                      onConfirmAction({
                        title: `Unpublish ${d.name}?`,
                        message:
                          "This removes the project from your public portfolio while keeping it saved as a draft.",
                        confirmLabel: "Unpublish",
                        danger: false,
                        onConfirm: async () => {
                          await adminApi.unpublishItem(item.id);
                          await onReload(true);
                          notify(`Unpublished "${d.name}".`);
                        },
                      })
                    }
                  >
                    <EyeOff size={13} aria-hidden="true" />
                    <span>Unpublish</span>
                  </button>
                )}

                <button
                  type="button"
                  className="admin-icon-btn admin-icon-btn--danger"
                  aria-label={`Delete ${d.name}`}
                  onClick={() =>
                    onConfirmAction({
                      title: `Delete ${d.name}?`,
                      message:
                        "This permanently deletes the project and its case study from the database.",
                      confirmLabel: "Delete Project",
                      onConfirm: async () => {
                        await adminApi.deleteItem(item.id);
                        await onReload(true);
                        notify(`Deleted "${d.name}".`);
                      },
                    })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
