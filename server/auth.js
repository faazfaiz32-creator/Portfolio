import crypto from "node:crypto";
import { config } from "./config.js";

export const SESSION_COOKIE_NAME = "portfolio_admin_session";
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;
const loginAttempts = new Map();

export function hashPassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (
    typeof password !== "string" ||
    typeof storedHash !== "string" ||
    !storedHash.includes(":")
  ) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, keyBuf.length);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function hashSessionToken(token) {
  return crypto
    .createHmac("sha256", config.sessionSecret)
    .update(token)
    .digest("hex");
}

export function createSession(db, adminId) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const now = Date.now();
  const expiresAt = now + config.sessionTtlHours * 60 * 60 * 1000;

  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now);
  db.prepare(
    "INSERT INTO sessions (id, admin_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(crypto.randomUUID(), adminId, tokenHash, expiresAt, now);

  return { rawToken, expiresAt };
}

export function getSessionAdmin(db, rawToken) {
  if (!rawToken || typeof rawToken !== "string") return null;
  const tokenHash = hashSessionToken(rawToken);
  const now = Date.now();
  const row = db
    .prepare(
      `SELECT s.id AS session_id, s.expires_at, u.id AS admin_id, u.email
       FROM sessions s
       JOIN admin_users u ON u.id = s.admin_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(tokenHash, now);
  return row || null;
}

export function revokeSession(db, rawToken) {
  if (!rawToken || typeof rawToken !== "string") return;
  const tokenHash = hashSessionToken(rawToken);
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
}

export function parseCookies(req) {
  const header = req.headers.cookie;
  const cookies = {};
  if (!header) return cookies;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function setSessionCookie(res, rawToken, expiresAt) {
  const maxAgeSec = Math.max(1, Math.floor((expiresAt - Date.now()) / 1000));
  res.cookie(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.cookieSecure,
    path: "/",
    maxAge: maxAgeSec * 1000,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.cookieSecure,
    path: "/",
  });
}

export function checkLoginRateLimit(ip) {
  const key = ip || "unknown";
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.windowStart > LOGIN_WINDOW_MS) {
    return { allowed: true };
  }
  if (entry.count >= MAX_LOGIN_ATTEMPTS) {
    const retryAfterSec = Math.ceil(
      (LOGIN_WINDOW_MS - (now - entry.windowStart)) / 1000
    );
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true };
}

export function recordLoginFailure(ip) {
  const key = ip || "unknown";
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.windowStart > LOGIN_WINDOW_MS) {
    loginAttempts.set(key, { count: 1, windowStart: now });
  } else {
    entry.count += 1;
  }
}

export function clearLoginFailures(ip) {
  loginAttempts.delete(ip || "unknown");
}

export function createRequireAdmin(db) {
  return function requireAdmin(req, res, next) {
    const cookies = parseCookies(req);
    const token = cookies[SESSION_COOKIE_NAME];
    const admin = getSessionAdmin(db, token);
    if (!admin) {
      return res.status(401).json({ error: "Authentication required." });
    }
    req.admin = admin;
    req.sessionToken = token;
    return next();
  };
}
