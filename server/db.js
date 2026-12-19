import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { config } from "./config.js";
import { hashPassword } from "./auth.js";
import {
  INITIAL_ABOUT,
  INITIAL_EDUCATION,
  INITIAL_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_RESUME_CONFIG,
  INITIAL_SKILLS,
  INITIAL_SOCIAL_LINKS,
} from "./seedData.js";

let dbInstance = null;

export function getDb() {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
  fs.mkdirSync(config.uploadDir, { recursive: true });

  const db = new DatabaseSync(config.dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

    CREATE TABLE IF NOT EXISTS singleton_sections (
      key TEXT PRIMARY KEY,
      draft_json TEXT NOT NULL,
      published_json TEXT,
      has_unpublished_changes INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      published_at TEXT
    );

    CREATE TABLE IF NOT EXISTS portfolio_items (
      id TEXT PRIMARY KEY,
      section TEXT NOT NULL,
      slug TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 0,
      has_unpublished_changes INTEGER NOT NULL DEFAULT 0,
      draft_json TEXT NOT NULL,
      published_json TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      published_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_items_section_order ON portfolio_items(section, sort_order);
    CREATE INDEX IF NOT EXISTS idx_items_section_slug ON portfolio_items(section, slug);
  `);

  seedInitialContent(db);
  seedInitialAdmin(db);

  dbInstance = db;
  return db;
}

function seedInitialAdmin(db) {
  const countRow = db.prepare("SELECT COUNT(*) AS count FROM admin_users").get();
  if (countRow && countRow.count > 0) return;

  if (!config.adminEmail) return;
  let passwordHash = config.adminPasswordHash;
  if (!passwordHash && config.adminPassword) {
    passwordHash = hashPassword(config.adminPassword);
  }
  if (!passwordHash) return;

  const now = new Date().toISOString();
  db.prepare(
    "INSERT INTO admin_users (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
  ).run(crypto.randomUUID(), config.adminEmail, passwordHash, now, now);
}

function seedInitialContent(db) {
  const existingProfile = db
    .prepare("SELECT key FROM singleton_sections WHERE key = 'profile'")
    .get();
  if (existingProfile) return;

  const now = new Date().toISOString();

  const insertSingleton = db.prepare(
    `INSERT INTO singleton_sections
     (key, draft_json, published_json, has_unpublished_changes, updated_at, published_at)
     VALUES (?, ?, ?, 0, ?, ?)`
  );

  insertSingleton.run(
    "profile",
    JSON.stringify(INITIAL_PROFILE),
    JSON.stringify(INITIAL_PROFILE),
    now,
    now
  );
  insertSingleton.run(
    "about",
    JSON.stringify(INITIAL_ABOUT),
    JSON.stringify(INITIAL_ABOUT),
    now,
    now
  );
  insertSingleton.run(
    "resume_config",
    JSON.stringify(INITIAL_RESUME_CONFIG),
    JSON.stringify(INITIAL_RESUME_CONFIG),
    now,
    now
  );

  const insertItem = db.prepare(
    `INSERT INTO portfolio_items
     (id, section, slug, sort_order, is_published, has_unpublished_changes, draft_json, published_json, created_at, updated_at, published_at)
     VALUES (?, ?, ?, ?, 1, 0, ?, ?, ?, ?, ?)`
  );

  INITIAL_SKILLS.forEach((skill, idx) => {
    const json = JSON.stringify(skill);
    insertItem.run(skill.id, "skill", null, idx, json, json, now, now, now);
  });

  INITIAL_PROJECTS.forEach((project, idx) => {
    const json = JSON.stringify(project);
    insertItem.run(
      project.id,
      "project",
      project.slug,
      idx,
      json,
      json,
      now,
      now,
      now
    );
  });

  INITIAL_EDUCATION.forEach((edu, idx) => {
    const json = JSON.stringify(edu);
    insertItem.run(edu.id, "education", null, idx, json, json, now, now, now);
  });

  INITIAL_SOCIAL_LINKS.forEach((link, idx) => {
    const json = JSON.stringify(link);
    insertItem.run(link.id, "social_link", null, idx, json, json, now, now, now);
  });
}
