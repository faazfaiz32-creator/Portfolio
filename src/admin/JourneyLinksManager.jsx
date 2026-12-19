import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  EyeOff,
  Plus,
  Save,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { adminApi } from "./adminApi";

const SECTION_CONFIGS = {
  education: {
    heading: "Education Management",
    subtitle: "Degrees, academic programs, and structured technical training.",
    addLabel: "Add Education",
    empty: {
      period: "",
      kind: "DEGREE",
      title: "",
      institution: "",
      subInstitution: "",
      location: "",
      summary: "",
      highlightsText: "",
      includeInResume: true,
    },
    getTitle: (d) => d.title,
    getSub: (d) => `${d.institution}${d.period ? ` · ${d.period}` : ""}`,
  },
  experience: {
    heading: "Experience & Internships",
    subtitle: "Work experience, internships, and collaborative engineering roles.",
    addLabel: "Add Experience",
    empty: {
      period: "",
      employmentType: "INTERNSHIP",
      role: "",
      company: "",
      location: "",
      summary: "",
      highlightsText: "",
      includeInResume: true,
    },
    getTitle: (d) => `${d.role} — ${d.company}`,
    getSub: (d) => `${d.employmentType}${d.period ? ` · ${d.period}` : ""}`,
  },
  certification: {
    heading: "Certifications",
    subtitle: "Verified credentials, courses, and professional certificates.",
    addLabel: "Add Certification",
    empty: {
      title: "",
      issuer: "",
      issueDate: "",
      credentialId: "",
      credentialUrl: "",
      summary: "",
      includeInResume: true,
    },
    getTitle: (d) => d.title,
    getSub: (d) => `${d.issuer}${d.issueDate ? ` · ${d.issueDate}` : ""}`,
  },
  social_link: {
    heading: "Social Links & Contact Channels",
    subtitle: "Links displayed in the Contact section of the public portfolio.",
    addLabel: "Add Link",
    empty: {
      label: "",
      value: "",
      href: "",
      external: true,
      description: "",
    },
    getTitle: (d) => `${d.label}: ${d.value}`,
    getSub: (d) => d.description || d.href,
  },
};

export default function JourneyLinksManager({
  section,
  items = [],
  onReload,
  notify,
  onConfirmAction,
}) {
  const cfg = SECTION_CONFIGS[section];
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(cfg.empty);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(cfg.empty);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    const d = item.draft;
    setEditingId(item.id);
    setForm({
      ...cfg.empty,
      ...d,
      highlightsText: Array.isArray(d.highlights) ? d.highlights.join("\n") : "",
    });
    setFormOpen(true);
  };

  const handleSave = async (publish) => {
    setSaving(true);
    try {
      const payload = { ...form };
      if (section === "education" || section === "experience") {
        payload.highlights = (form.highlightsText || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        delete payload.highlightsText;
      }

      if (editingId) {
        await adminApi.updateItem(editingId, payload, publish);
      } else {
        await adminApi.createItem(section, payload, publish);
      }
      setFormOpen(false);
      await onReload(publish);
      notify(publish ? "Saved and published." : "Saved as draft.");
    } catch (err) {
      notify(err.message || "Failed to save.", "error");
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
      await adminApi.reorderItems(section, nextIds);
      await onReload(true);
    } catch (err) {
      notify(err.message || "Reorder failed.", "error");
    }
  };

  return (
    <div className="admin-stack">
      <div className="admin-toolbar">
        <div>
          <h2 className="admin-section-heading">{cfg.heading}</h2>
          <p className="admin-card-sub">{cfg.subtitle}</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openNew}>
          <Plus size={16} aria-hidden="true" />
          <span>{cfg.addLabel}</span>
        </button>
      </div>

      {formOpen && (
        <section className="admin-card admin-card--highlight">
          <div className="admin-card-header">
            <h3>{editingId ? `Edit Entry` : cfg.addLabel}</h3>
            <button
              type="button"
              className="admin-icon-btn"
              onClick={() => setFormOpen(false)}
              aria-label="Close form"
            >
              <X size={16} />
            </button>
          </div>

          {section === "education" && (
            <>
              <div className="admin-grid-2">
                <label className="admin-field">
                  <span>Degree / Program Title *</span>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </label>
                <label className="admin-field">
                  <span>Institution *</span>
                  <input
                    type="text"
                    value={form.institution}
                    onChange={(e) => setForm({ ...form, institution: e.target.value })}
                  />
                </label>
                <label className="admin-field">
                  <span>College / Sub-Institution</span>
                  <input
                    type="text"
                    value={form.subInstitution}
                    onChange={(e) =>
                      setForm({ ...form, subInstitution: e.target.value })
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Kind</span>
                  <input
                    type="text"
                    value={form.kind}
                    onChange={(e) => setForm({ ...form, kind: e.target.value })}
                    placeholder="DEGREE / CERTIFICATION COURSE"
                  />
                </label>
                <label className="admin-field">
                  <span>Period</span>
                  <input
                    type="text"
                    value={form.period}
                    onChange={(e) => setForm({ ...form, period: e.target.value })}
                    placeholder="2023 — 2026"
                  />
                </label>
                <label className="admin-field">
                  <span>Location</span>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </label>
              </div>
              <label className="admin-field" style={{ marginTop: "0.85rem" }}>
                <span>Summary</span>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </label>
              <label className="admin-field" style={{ marginTop: "0.85rem" }}>
                <span>Highlights (one bullet per line)</span>
                <textarea
                  rows={3}
                  value={form.highlightsText}
                  onChange={(e) =>
                    setForm({ ...form, highlightsText: e.target.value })
                  }
                />
              </label>
              <label className="admin-checkbox" style={{ marginTop: "0.85rem" }}>
                <input
                  type="checkbox"
                  checked={form.includeInResume}
                  onChange={(e) =>
                    setForm({ ...form, includeInResume: e.target.checked })
                  }
                />
                <span>Include in ATS Resume / CV</span>
              </label>
            </>
          )}

          {section === "experience" && (
            <>
              <div className="admin-grid-2">
                <label className="admin-field">
                  <span>Role / Job Title *</span>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="Junior Full-Stack Intern"
                  />
                </label>
                <label className="admin-field">
                  <span>Company / Organization *</span>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                  />
                </label>
                <label className="admin-field">
                  <span>Employment Type</span>
                  <input
                    type="text"
                    value={form.employmentType}
                    onChange={(e) =>
                      setForm({ ...form, employmentType: e.target.value })
                    }
                    placeholder="INTERNSHIP / FULL-TIME"
                  />
                </label>
                <label className="admin-field">
                  <span>Period</span>
                  <input
                    type="text"
                    value={form.period}
                    onChange={(e) => setForm({ ...form, period: e.target.value })}
                    placeholder="May 2025 — Aug 2025"
                  />
                </label>
                <label className="admin-field">
                  <span>Location</span>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </label>
              </div>
              <label className="admin-field" style={{ marginTop: "0.85rem" }}>
                <span>Summary</span>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </label>
              <label className="admin-field" style={{ marginTop: "0.85rem" }}>
                <span>Key Contributions / Highlights (one bullet per line)</span>
                <textarea
                  rows={3}
                  value={form.highlightsText}
                  onChange={(e) =>
                    setForm({ ...form, highlightsText: e.target.value })
                  }
                />
              </label>
              <label className="admin-checkbox" style={{ marginTop: "0.85rem" }}>
                <input
                  type="checkbox"
                  checked={form.includeInResume}
                  onChange={(e) =>
                    setForm({ ...form, includeInResume: e.target.checked })
                  }
                />
                <span>Include in ATS Resume / CV</span>
              </label>
            </>
          )}

          {section === "certification" && (
            <>
              <div className="admin-grid-2">
                <label className="admin-field">
                  <span>Certification Title *</span>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </label>
                <label className="admin-field">
                  <span>Issuing Organization *</span>
                  <input
                    type="text"
                    value={form.issuer}
                    onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                  />
                </label>
                <label className="admin-field">
                  <span>Issue Date / Period</span>
                  <input
                    type="text"
                    value={form.issueDate}
                    onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                    placeholder="2025"
                  />
                </label>
                <label className="admin-field">
                  <span>Credential ID</span>
                  <input
                    type="text"
                    value={form.credentialId}
                    onChange={(e) =>
                      setForm({ ...form, credentialId: e.target.value })
                    }
                  />
                </label>
                <label className="admin-field">
                  <span>Credential Verification URL</span>
                  <input
                    type="url"
                    value={form.credentialUrl}
                    onChange={(e) =>
                      setForm({ ...form, credentialUrl: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </label>
              </div>
              <label className="admin-field" style={{ marginTop: "0.85rem" }}>
                <span>Summary</span>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </label>
              <label className="admin-checkbox" style={{ marginTop: "0.85rem" }}>
                <input
                  type="checkbox"
                  checked={form.includeInResume}
                  onChange={(e) =>
                    setForm({ ...form, includeInResume: e.target.checked })
                  }
                />
                <span>Include in ATS Resume / CV</span>
              </label>
            </>
          )}

          {section === "social_link" && (
            <>
              <div className="admin-grid-2">
                <label className="admin-field">
                  <span>Label *</span>
                  <input
                    type="text"
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    placeholder="GITHUB"
                  />
                </label>
                <label className="admin-field">
                  <span>Display Value *</span>
                  <input
                    type="text"
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: e.target.value })}
                    placeholder="github.com/username"
                  />
                </label>
                <label className="admin-field">
                  <span>Target URL (https:// or mailto:) *</span>
                  <input
                    type="text"
                    value={form.href}
                    onChange={(e) => setForm({ ...form, href: e.target.value })}
                    placeholder="https://..."
                  />
                </label>
                <label className="admin-field">
                  <span>Description</span>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />
                </label>
              </div>
              <label className="admin-checkbox" style={{ marginTop: "0.85rem" }}>
                <input
                  type="checkbox"
                  checked={form.external}
                  onChange={(e) => setForm({ ...form, external: e.target.checked })}
                />
                <span>Open in new tab (external link)</span>
              </label>
            </>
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

      {items.length === 0 ? (
        <div className="admin-empty-box">
          No entries yet. Click &ldquo;{cfg.addLabel}&rdquo; when you have verified
          details to add.
        </div>
      ) : (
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
                    aria-label="Move up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    disabled={idx === items.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Move down"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>

                <div className="admin-row-main">
                  <div className="admin-row-top">
                    <strong className="admin-row-title">{cfg.getTitle(d)}</strong>
                    {item.isPublished ? (
                      <span className="admin-badge admin-badge--live">
                        {item.hasUnpublishedChanges
                          ? "LIVE (EDITS IN DRAFT)"
                          : "PUBLISHED"}
                      </span>
                    ) : (
                      <span className="admin-badge admin-badge--draft">DRAFT</span>
                    )}
                  </div>
                  <p className="admin-row-desc">{cfg.getSub(d)}</p>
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

                  {(!item.isPublished || item.hasUnpublishedChanges) && (
                    <button
                      type="button"
                      className="btn btn--primary btn--xs"
                      onClick={async () => {
                        await adminApi.publishItem(item.id);
                        await onReload(true);
                        notify("Entry published.");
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
                          title: "Unpublish entry?",
                          message:
                            "This hides the entry from your public portfolio while keeping it saved as a draft.",
                          confirmLabel: "Unpublish",
                          danger: false,
                          onConfirm: async () => {
                            await adminApi.unpublishItem(item.id);
                            await onReload(true);
                            notify("Entry unpublished.");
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
                    aria-label="Delete entry"
                    onClick={() =>
                      onConfirmAction({
                        title: "Delete entry?",
                        message: "This permanently removes the entry.",
                        confirmLabel: "Delete",
                        onConfirm: async () => {
                          await adminApi.deleteItem(item.id);
                          await onReload(true);
                          notify("Entry deleted.");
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
      )}
    </div>
  );
}
