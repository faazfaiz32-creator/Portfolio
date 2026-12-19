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
import SkillIcon, { SKILL_ICON_OPTIONS } from "../components/SkillIcon";

const EMPTY_SKILL = {
  name: "",
  category: "Frontend",
  level: "Core",
  icon: "",
  application: "",
  includeInResume: true,
};

const PRESET_CATEGORIES = ["Frontend", "Backend", "Database", "DevOps", "Tools"];

export default function SkillsManager({
  items = [],
  onReload,
  notify,
  onConfirmAction,
}) {
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_SKILL);
  const [customCategory, setCustomCategory] = useState("");
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_SKILL);
    setCustomCategory("");
    setFormOpen(true);
  };

  const openEdit = (item) => {
    const d = item.draft;
    const isPreset = PRESET_CATEGORIES.includes(d.category);
    setEditingId(item.id);
    setForm({
      name: d.name || "",
      category: isPreset ? d.category : "__custom__",
      level: d.level || "Core",
      icon: d.icon || "",
      application: d.application || "",
      includeInResume: d.includeInResume !== false,
    });
    setCustomCategory(isPreset ? "" : d.category || "");
    setFormOpen(true);
  };

  const handleSave = async (publish) => {
    setSaving(true);
    try {
      const category =
        form.category === "__custom__"
          ? customCategory.trim() || "Other"
          : form.category;
      const payload = { ...form, category };
      if (editingId) {
        await adminApi.updateItem(editingId, payload, publish);
      } else {
        await adminApi.createItem("skill", payload, publish);
      }
      setFormOpen(false);
      await onReload(publish);
      notify(
        publish
          ? `Skill "${payload.name}" published.`
          : `Skill "${payload.name}" saved as draft.`
      );
    } catch (err) {
      notify(err.message || "Failed to save skill.", "error");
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
      await adminApi.reorderItems("skill", nextIds);
      await onReload(true);
    } catch (err) {
      notify(err.message || "Reorder failed.", "error");
    }
  };

  return (
    <div className="admin-stack">
      <div className="admin-toolbar">
        <div>
          <h2 className="admin-section-heading">Skills Management</h2>
          <p className="admin-card-sub">
            Add, categorize, reorder, and publish technical skills. Published skills
            update the Skills section, marquee ticker, and ATS resume.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openNew}>
          <Plus size={16} aria-hidden="true" />
          <span>Add Skill</span>
        </button>
      </div>

      {formOpen && (
        <section className="admin-card admin-card--highlight">
          <div className="admin-card-header">
            <h3>{editingId ? "Edit Skill" : "New Skill"}</h3>
            <button
              type="button"
              className="admin-icon-btn"
              onClick={() => setFormOpen(false)}
              aria-label="Close skill form"
            >
              <X size={16} />
            </button>
          </div>

          <div className="admin-grid-2">
            <label className="admin-field">
              <span>Skill Name *</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Docker, PostgreSQL, TypeScript"
              />
            </label>

            <label className="admin-field">
              <span>Category</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {PRESET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">Custom Category...</option>
              </select>
            </label>

            {form.category === "__custom__" && (
              <label className="admin-field">
                <span>Custom Category Name</span>
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="e.g., Cloud, Testing"
                />
              </label>
            )}

            <label className="admin-field">
              <span>Level</span>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
              >
                <option value="Core">Core</option>
                <option value="Supporting">Supporting</option>
                <option value="Familiar">Familiar</option>
              </select>
            </label>

            <label className="admin-field">
              <span>Optional Icon</span>
              <select
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
              >
                {SKILL_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="admin-field" style={{ marginTop: "0.85rem" }}>
            <span>Practical Application (shown in public Skills table)</span>
            <textarea
              rows={2}
              value={form.application}
              onChange={(e) => setForm({ ...form, application: e.target.value })}
              placeholder="How you use this technology in real builds..."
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
            <span>Include this skill in generated ATS Resume / CV</span>
          </label>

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
                  <strong className="admin-row-title">
                    <SkillIcon name={d.icon} size={15} />
                    <span>{d.name}</span>
                  </strong>
                  <span className="admin-badge admin-badge--cat">{d.category}</span>
                  {item.isPublished ? (
                    <span className="admin-badge admin-badge--live">
                      {item.hasUnpublishedChanges ? "LIVE (EDITS IN DRAFT)" : "PUBLISHED"}
                    </span>
                  ) : (
                    <span className="admin-badge admin-badge--draft">DRAFT</span>
                  )}
                  {d.includeInResume !== false && (
                    <span className="admin-badge admin-badge--muted">IN CV</span>
                  )}
                </div>
                {d.application && <p className="admin-row-desc">{d.application}</p>}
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
                          "This hides the skill from your public portfolio and resume while keeping it saved as a draft.",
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
                        "This permanently removes the skill from both draft and published portfolio data.",
                      confirmLabel: "Delete Skill",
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
