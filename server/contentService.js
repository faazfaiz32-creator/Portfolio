import crypto from "node:crypto";
import {
  isAllowedSection,
  validateItemPayload,
  validateSingletonPayload,
} from "./validation.js";

function parseJson(str, fallback = null) {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export function getPublicPortfolio(db) {
  const singletons = db
    .prepare("SELECT key, published_json FROM singleton_sections")
    .all();

  const singletonMap = {};
  for (const row of singletons) {
    if (row.published_json) {
      singletonMap[row.key] = parseJson(row.published_json);
    }
  }

  const publishedItems = db
    .prepare(
      `SELECT id, section, slug, sort_order, published_json
       FROM portfolio_items
       WHERE is_published = 1 AND published_json IS NOT NULL
       ORDER BY sort_order ASC, created_at ASC`
    )
    .all();

  const grouped = {
    skill: [],
    project: [],
    education: [],
    experience: [],
    certification: [],
    social_link: [],
  };

  for (const row of publishedItems) {
    const parsed = parseJson(row.published_json);
    if (!parsed) continue;
    if (grouped[row.section]) {
      grouped[row.section].push({ ...parsed, id: row.id });
    }
  }

  // Renumber published projects sequentially (01, 02, ...) while preserving sort_order
  const projects = grouped.project.map((proj, idx) => ({
    ...proj,
    number: String(idx + 1).padStart(2, "0"),
  }));

  return {
    profile: singletonMap.profile || {},
    about: singletonMap.about || {},
    resumeConfig: singletonMap.resume_config || {},
    skills: grouped.skill,
    projects,
    education: grouped.education,
    experience: grouped.experience,
    certifications: grouped.certification,
    socialLinks: grouped.social_link,
  };
}

export function getPublicResumeData(db) {
  const portfolio = getPublicPortfolio(db);
  return buildResumeView(portfolio);
}

export function getDraftResumeData(db) {
  const adminData = getAdminContent(db);
  const portfolioLike = {
    profile: adminData.singletons.profile?.draft || {},
    about: adminData.singletons.about?.draft || {},
    resumeConfig: adminData.singletons.resume_config?.draft || {},
    skills: adminData.items.skill.map((i) => i.draft),
    projects: adminData.items.project.map((i, idx) => ({
      ...i.draft,
      number: String(idx + 1).padStart(2, "0"),
    })),
    education: adminData.items.education.map((i) => i.draft),
    experience: adminData.items.experience.map((i) => i.draft),
    certifications: adminData.items.certification.map((i) => i.draft),
    socialLinks: adminData.items.social_link.map((i) => i.draft),
  };
  return buildResumeView(portfolioLike);
}

function buildResumeView(data) {
  const cfg = data.resumeConfig || {};
  const skills = (data.skills || []).filter((s) => s.includeInResume !== false);
  const projects = (data.projects || []).filter((p) => p.includeInResume !== false);
  const education = (data.education || []).filter((e) => e.includeInResume !== false);
  const experience = (data.experience || []).filter((e) => e.includeInResume !== false);
  const certifications = (data.certifications || []).filter(
    (c) => c.includeInResume !== false
  );

  // Group skills by category preserving order
  const skillGroups = [];
  const catMap = new Map();
  for (const skill of skills) {
    const cat = skill.category || "Other";
    if (!catMap.has(cat)) {
      const group = { category: cat, items: [] };
      catMap.set(cat, group);
      skillGroups.push(group);
    }
    catMap.get(cat).items.push(skill.name);
  }

  return {
    profile: data.profile,
    resumeConfig: cfg,
    summary: cfg.summaryOverride?.trim() || data.profile?.positioning || "",
    targetRole: cfg.targetRole?.trim() || data.profile?.role || "",
    skillGroups,
    skills,
    projects,
    education,
    experience,
    certifications,
  };
}

export function getAdminContent(db) {
  const singletonRows = db
    .prepare(
      `SELECT key, draft_json, published_json, has_unpublished_changes, updated_at, published_at
       FROM singleton_sections`
    )
    .all();

  const singletons = {};
  for (const row of singletonRows) {
    singletons[row.key] = {
      key: row.key,
      draft: parseJson(row.draft_json, {}),
      published: parseJson(row.published_json, null),
      hasUnpublishedChanges: Boolean(row.has_unpublished_changes),
      updatedAt: row.updated_at,
      publishedAt: row.published_at,
    };
  }

  const itemRows = db
    .prepare(
      `SELECT id, section, slug, sort_order, is_published, has_unpublished_changes, draft_json, published_json, created_at, updated_at, published_at
       FROM portfolio_items
       ORDER BY sort_order ASC, created_at ASC`
    )
    .all();

  const items = {
    skill: [],
    project: [],
    education: [],
    experience: [],
    certification: [],
    social_link: [],
  };

  for (const row of itemRows) {
    if (!items[row.section]) continue;
    const draft = parseJson(row.draft_json, {});
    const published = parseJson(row.published_json, null);
    items[row.section].push({
      id: row.id,
      section: row.section,
      slug: row.slug,
      sortOrder: row.sort_order,
      isPublished: Boolean(row.is_published),
      hasUnpublishedChanges: Boolean(row.has_unpublished_changes),
      draft: { ...draft, id: row.id },
      published: published ? { ...published, id: row.id } : null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      publishedAt: row.published_at,
    });
  }

  return { singletons, items };
}

export function saveSingleton(db, key, payload, { publish = false } = {}) {
  if (!["profile", "about", "resume_config"].includes(key)) {
    throw new Error(`Invalid singleton key: ${key}`);
  }
  const validated = validateSingletonPayload(key, payload);
  const json = JSON.stringify(validated);
  const now = new Date().toISOString();

  const existing = db
    .prepare("SELECT key, published_json FROM singleton_sections WHERE key = ?")
    .get(key);

  if (!existing) {
    db.prepare(
      `INSERT INTO singleton_sections
       (key, draft_json, published_json, has_unpublished_changes, updated_at, published_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(key, json, publish ? json : null, publish ? 0 : 1, now, publish ? now : null);
  } else if (publish) {
    db.prepare(
      `UPDATE singleton_sections
       SET draft_json = ?, published_json = ?, has_unpublished_changes = 0, updated_at = ?, published_at = ?
       WHERE key = ?`
    ).run(json, json, now, now, key);
  } else {
    const hasChanges = existing.published_json !== json ? 1 : 0;
    db.prepare(
      `UPDATE singleton_sections
       SET draft_json = ?, has_unpublished_changes = ?, updated_at = ?
       WHERE key = ?`
    ).run(json, hasChanges, now, key);
  }

  return getAdminContent(db).singletons[key];
}

export function publishSingleton(db, key) {
  const row = db
    .prepare("SELECT draft_json FROM singleton_sections WHERE key = ?")
    .get(key);
  if (!row) throw new Error(`Singleton not found: ${key}`);
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE singleton_sections
     SET published_json = draft_json, has_unpublished_changes = 0, published_at = ?
     WHERE key = ?`
  ).run(now, key);
  return getAdminContent(db).singletons[key];
}

export function discardSingletonDraft(db, key) {
  const row = db
    .prepare("SELECT published_json FROM singleton_sections WHERE key = ?")
    .get(key);
  if (!row || !row.published_json) {
    throw new Error("No published version exists to revert to.");
  }
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE singleton_sections
     SET draft_json = published_json, has_unpublished_changes = 0, updated_at = ?
     WHERE key = ?`
  ).run(now, key);
  return getAdminContent(db).singletons[key];
}

export function createItem(db, section, payload, { publish = false } = {}) {
  if (!isAllowedSection(section)) {
    throw new Error(`Invalid section: ${section}`);
  }
  const id = `${section}-${crypto.randomUUID().slice(0, 8)}`;
  const validated = validateItemPayload(section, payload, id);
  validated.id = id;

  if (section === "project") {
    const dup = db
      .prepare("SELECT id FROM portfolio_items WHERE section = 'project' AND slug = ?")
      .get(validated.slug);
    if (dup) {
      throw new Error(`A project with slug "${validated.slug}" already exists.`);
    }
  }

  const maxOrderRow = db
    .prepare("SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM portfolio_items WHERE section = ?")
    .get(section);
  const sortOrder = (maxOrderRow?.max_order ?? -1) + 1;

  if (section === "project" && !payload.number) {
    validated.number = String(sortOrder + 1).padStart(2, "0");
  }

  const json = JSON.stringify(validated);
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO portfolio_items
     (id, section, slug, sort_order, is_published, has_unpublished_changes, draft_json, published_json, created_at, updated_at, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    section,
    section === "project" ? validated.slug : null,
    sortOrder,
    publish ? 1 : 0,
    publish ? 0 : 1,
    json,
    publish ? json : null,
    now,
    now,
    publish ? now : null
  );

  return getItemById(db, id);
}

export function updateItem(db, id, payload, { publish = false } = {}) {
  const existing = db
    .prepare("SELECT * FROM portfolio_items WHERE id = ?")
    .get(id);
  if (!existing) throw new Error("Item not found.");

  const validated = validateItemPayload(existing.section, payload, id);
  validated.id = id;

  if (existing.section === "project") {
    const dup = db
      .prepare(
        "SELECT id FROM portfolio_items WHERE section = 'project' AND slug = ? AND id != ?"
      )
      .get(validated.slug, id);
    if (dup) {
      throw new Error(`Another project already uses slug "${validated.slug}".`);
    }
  }

  const json = JSON.stringify(validated);
  const now = new Date().toISOString();

  if (publish) {
    db.prepare(
      `UPDATE portfolio_items
       SET slug = ?, draft_json = ?, published_json = ?, is_published = 1, has_unpublished_changes = 0, updated_at = ?, published_at = ?
       WHERE id = ?`
    ).run(
      existing.section === "project" ? validated.slug : null,
      json,
      json,
      now,
      now,
      id
    );
  } else {
    const hasChanges =
      !existing.is_published || existing.published_json !== json ? 1 : 0;
    db.prepare(
      `UPDATE portfolio_items
       SET slug = ?, draft_json = ?, has_unpublished_changes = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      existing.section === "project" ? validated.slug : null,
      json,
      hasChanges,
      now,
      id
    );
  }

  return getItemById(db, id);
}

export function publishItem(db, id) {
  const existing = db
    .prepare("SELECT * FROM portfolio_items WHERE id = ?")
    .get(id);
  if (!existing) throw new Error("Item not found.");
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE portfolio_items
     SET published_json = draft_json, is_published = 1, has_unpublished_changes = 0, published_at = ?
     WHERE id = ?`
  ).run(now, id);
  return getItemById(db, id);
}

export function unpublishItem(db, id) {
  const existing = db
    .prepare("SELECT * FROM portfolio_items WHERE id = ?")
    .get(id);
  if (!existing) throw new Error("Item not found.");
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE portfolio_items
     SET is_published = 0, published_json = NULL, has_unpublished_changes = 1, updated_at = ?
     WHERE id = ?`
  ).run(now, id);
  return getItemById(db, id);
}

export function discardItemDraft(db, id) {
  const existing = db
    .prepare("SELECT * FROM portfolio_items WHERE id = ?")
    .get(id);
  if (!existing || !existing.published_json) {
    throw new Error("No published version exists to revert to.");
  }
  const pub = parseJson(existing.published_json, {});
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE portfolio_items
     SET slug = ?, draft_json = published_json, has_unpublished_changes = 0, updated_at = ?
     WHERE id = ?`
  ).run(existing.section === "project" ? pub.slug || existing.slug : null, now, id);
  return getItemById(db, id);
}

export function deleteItem(db, id) {
  const res = db.prepare("DELETE FROM portfolio_items WHERE id = ?").run(id);
  if (res.changes === 0) throw new Error("Item not found.");
}

export function reorderItems(db, section, orderedIds) {
  if (!isAllowedSection(section)) {
    throw new Error(`Invalid section: ${section}`);
  }
  if (!Array.isArray(orderedIds)) {
    throw new Error("orderedIds array is required.");
  }
  const stmt = db.prepare(
    "UPDATE portfolio_items SET sort_order = ? WHERE id = ? AND section = ?"
  );
  db.exec("BEGIN");
  try {
    orderedIds.forEach((id, index) => {
      stmt.run(index, String(id), section);
    });
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function publishAllChanges(db) {
  const now = new Date().toISOString();
  db.exec("BEGIN");
  try {
    db.prepare(
      `UPDATE singleton_sections
       SET published_json = draft_json, has_unpublished_changes = 0, published_at = ?
       WHERE has_unpublished_changes = 1 OR published_json IS NULL`
    ).run(now);

    db.prepare(
      `UPDATE portfolio_items
       SET published_json = draft_json, is_published = 1, has_unpublished_changes = 0, published_at = ?
       WHERE has_unpublished_changes = 1 OR is_published = 0`
    ).run(now);

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return getAdminContent(db);
}

function getItemById(db, id) {
  const row = db.prepare("SELECT * FROM portfolio_items WHERE id = ?").get(id);
  if (!row) return null;
  const draft = parseJson(row.draft_json, {});
  const published = parseJson(row.published_json, null);
  return {
    id: row.id,
    section: row.section,
    slug: row.slug,
    sortOrder: row.sort_order,
    isPublished: Boolean(row.is_published),
    hasUnpublishedChanges: Boolean(row.has_unpublished_changes),
    draft: { ...draft, id: row.id },
    published: published ? { ...published, id: row.id } : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}
