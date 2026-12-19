import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import express from "express";
import multer from "multer";
import { config } from "./config.js";
import { getDb } from "./db.js";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  clearSessionCookie,
  createRequireAdmin,
  createSession,
  getSessionAdmin,
  parseCookies,
  recordLoginFailure,
  revokeSession,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  verifyPassword,
} from "./auth.js";
import {
  createItem,
  deleteItem,
  discardItemDraft,
  discardSingletonDraft,
  getAdminContent,
  getDraftResumeData,
  getPublicPortfolio,
  getPublicResumeData,
  publishAllChanges,
  publishItem,
  publishSingleton,
  reorderItems,
  saveSingleton,
  unpublishItem,
  updateItem,
} from "./contentService.js";
import { generateResumePdfBuffer } from "./pdfGenerator.js";
import { slugify, validateImageMagicBytes } from "./validation.js";

const db = getDb();
const requireAdmin = createRequireAdmin(db);
const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

// Security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// Serve uploaded images safely
app.use(
  "/uploads",
  express.static(config.uploadDir, {
    fallthrough: false,
    maxAge: "7d",
    setHeaders(res) {
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);
app.use("/uploads", (_err, _req, res, _next) => {
  res.status(404).json({ error: "File not found." });
});

// Multer in-memory upload for magic-byte inspection before writing to disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const allowed = new Set(["image/png", "image/jpeg", "image/jpg", "image/webp"]);
    if (!allowed.has(file.mimetype)) {
      return cb(new Error("Only PNG, JPEG, and WebP images are allowed."));
    }
    return cb(null, true);
  },
});

// ==================== PUBLIC ROUTES ====================

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/portfolio", (_req, res) => {
  try {
    const portfolio = getPublicPortfolio(db);
    res.setHeader("Cache-Control", "no-store");
    res.json(portfolio);
  } catch (err) {
    console.error("Failed to fetch public portfolio:", err);
    res.status(500).json({ error: "Failed to load portfolio data." });
  }
});

app.get("/api/projects/:slug", (req, res) => {
  try {
    const portfolio = getPublicPortfolio(db);
    const project = portfolio.projects.find((p) => p.slug === req.params.slug);
    if (!project) {
      return res.status(404).json({ error: "Project not found." });
    }
    return res.json(project);
  } catch (err) {
    console.error("Failed to fetch project:", err);
    return res.status(500).json({ error: "Failed to load project." });
  }
});

app.get("/api/resume", (_req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    res.json(getPublicResumeData(db));
  } catch (err) {
    console.error("Failed to fetch resume data:", err);
    res.status(500).json({ error: "Failed to load resume data." });
  }
});

app.get("/api/resume/pdf", async (_req, res) => {
  try {
    const resumeData = getPublicResumeData(db);
    const pdfBuffer = await generateResumePdfBuffer(resumeData);
    const safeName = slugify(resumeData.profile?.name || "resume") || "resume";
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeName}-cv.pdf"`
    );
    res.setHeader("Cache-Control", "no-store");
    res.send(pdfBuffer);
  } catch (err) {
    console.error("Failed to generate resume PDF:", err);
    res.status(500).json({ error: "Failed to generate PDF resume." });
  }
});

// ==================== AUTH ROUTES ====================

app.get("/api/auth/session", (req, res) => {
  const cookies = parseCookies(req);
  const admin = getSessionAdmin(db, cookies[SESSION_COOKIE_NAME]);
  if (!admin) {
    return res.json({ authenticated: false, admin: null });
  }
  return res.json({
    authenticated: true,
    admin: { id: admin.admin_id, email: admin.email },
  });
});

app.post("/api/auth/login", (req, res) => {
  const clientIp = req.ip || req.socket?.remoteAddress || "unknown";
  const rate = checkLoginRateLimit(clientIp);
  if (!rate.allowed) {
    return res.status(429).json({
      error: `Too many failed login attempts. Try again in ${rate.retryAfterSec} seconds.`,
    });
  }

  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const password =
    typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = db
    .prepare("SELECT id, email, password_hash FROM admin_users WHERE email = ?")
    .get(email);

  if (!user || !verifyPassword(password, user.password_hash)) {
    recordLoginFailure(clientIp);
    return res.status(401).json({ error: "Invalid email or password." });
  }

  clearLoginFailures(clientIp);
  const { rawToken, expiresAt } = createSession(db, user.id);
  setSessionCookie(res, rawToken, expiresAt);

  return res.json({
    authenticated: true,
    admin: { id: user.id, email: user.email },
  });
});

app.post("/api/auth/logout", (req, res) => {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE_NAME];
  if (token) {
    revokeSession(db, token);
  }
  clearSessionCookie(res);
  res.json({ ok: true });
});

// ==================== ADMIN PROTECTED ROUTES ====================

app.get("/api/admin/content", requireAdmin, (_req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    res.json(getAdminContent(db));
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to load admin content." });
  }
});

app.put("/api/admin/singleton/:key", requireAdmin, (req, res) => {
  try {
    const publish = Boolean(req.body?.publish);
    const data = req.body?.data ?? req.body;
    const updated = saveSingleton(db, req.params.key, data, { publish });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message || "Invalid payload." });
  }
});

app.post("/api/admin/singleton/:key/publish", requireAdmin, (req, res) => {
  try {
    const updated = publishSingleton(db, req.params.key);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message || "Failed to publish section." });
  }
});

app.post("/api/admin/singleton/:key/discard", requireAdmin, (req, res) => {
  try {
    const updated = discardSingletonDraft(db, req.params.key);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message || "Failed to discard draft." });
  }
});

app.post("/api/admin/items/:section", requireAdmin, (req, res) => {
  try {
    const publish = Boolean(req.body?.publish);
    const data = req.body?.data ?? req.body;
    const created = createItem(db, req.params.section, data, { publish });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message || "Failed to create item." });
  }
});

app.put("/api/admin/items/:id", requireAdmin, (req, res) => {
  try {
    const publish = Boolean(req.body?.publish);
    const data = req.body?.data ?? req.body;
    const updated = updateItem(db, req.params.id, data, { publish });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message || "Failed to update item." });
  }
});

app.post("/api/admin/items/:id/publish", requireAdmin, (req, res) => {
  try {
    const updated = publishItem(db, req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message || "Failed to publish item." });
  }
});

app.post("/api/admin/items/:id/unpublish", requireAdmin, (req, res) => {
  try {
    const updated = unpublishItem(db, req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message || "Failed to unpublish item." });
  }
});

app.post("/api/admin/items/:id/discard", requireAdmin, (req, res) => {
  try {
    const updated = discardItemDraft(db, req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message || "Failed to discard draft." });
  }
});

app.delete("/api/admin/items/:id", requireAdmin, (req, res) => {
  try {
    deleteItem(db, req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(404).json({ error: err.message || "Item not found." });
  }
});

app.post("/api/admin/reorder/:section", requireAdmin, (req, res) => {
  try {
    reorderItems(db, req.params.section, req.body?.orderedIds);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message || "Failed to reorder items." });
  }
});

app.post("/api/admin/publish-all", requireAdmin, (_req, res) => {
  try {
    const content = publishAllChanges(db);
    res.json(content);
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to publish changes." });
  }
});

app.get("/api/admin/resume/preview", requireAdmin, (req, res) => {
  try {
    const mode = req.query.mode === "published" ? "published" : "draft";
    const data =
      mode === "published" ? getPublicResumeData(db) : getDraftResumeData(db);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Failed to build resume preview." });
  }
});

app.get("/api/admin/resume/pdf", requireAdmin, async (req, res) => {
  try {
    const mode = req.query.mode === "draft" ? "draft" : "published";
    const resumeData =
      mode === "draft" ? getDraftResumeData(db) : getPublicResumeData(db);
    const pdfBuffer = await generateResumePdfBuffer(resumeData);
    const safeName = slugify(resumeData.profile?.name || "resume") || "resume";
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeName}-${mode}-cv.pdf"`
    );
    res.setHeader("Cache-Control", "no-store");
    res.send(pdfBuffer);
  } catch (err) {
    console.error("Admin PDF error:", err);
    res.status(500).json({ error: "Failed to generate PDF." });
  }
});

app.post("/api/admin/upload", requireAdmin, (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || "Upload failed." });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided." });
    }
    const ext = validateImageMagicBytes(req.file.buffer, req.file.mimetype);
    if (!ext) {
      return res.status(400).json({
        error: "File content does not match a valid PNG, JPEG, or WebP image.",
      });
    }
    const filename = `${crypto.randomUUID()}${ext}`;
    const destPath = path.join(config.uploadDir, filename);
    fs.writeFileSync(destPath, req.file.buffer);
    return res.status(201).json({ url: `/uploads/${filename}` });
  });
});

// ==================== PRODUCTION STATIC SERVING ====================
const distDir = path.join(config.rootDir, "dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });
}

app.listen(config.port, () => {
  console.log(`Portfolio API server listening on http://localhost:${config.port}`);
});
