import crypto from "node:crypto";
import { getDb } from "./db.js";
import { config } from "./config.js";
import { hashPassword } from "./auth.js";

const args = process.argv.slice(2);
const emailArg = args[0] || config.adminEmail;
const passwordArg = args[1] || config.adminPassword;

if (!emailArg || !passwordArg) {
  console.error(
    "Usage: npm run seed:admin -- <email> <password> (or set ADMIN_EMAIL and ADMIN_PASSWORD in .env)"
  );
  process.exit(1);
}

const email = emailArg.trim().toLowerCase();
const passwordHash = hashPassword(passwordArg);
const db = getDb();
const now = new Date().toISOString();

const existing = db
  .prepare("SELECT id FROM admin_users WHERE email = ?")
  .get(email);

if (existing) {
  db.prepare(
    "UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?"
  ).run(passwordHash, now, existing.id);
  db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(existing.id);
  console.log(`Updated admin password for ${email} and cleared old sessions.`);
} else {
  db.prepare(
    "INSERT INTO admin_users (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
  ).run(crypto.randomUUID(), email, passwordHash, now, now);
  console.log(`Created admin user: ${email}`);
}
