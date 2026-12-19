import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(ROOT_DIR, ".env") });

export const config = {
  rootDir: ROOT_DIR,
  port: Number(process.env.PORT) || 3001,
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  dbPath: path.resolve(ROOT_DIR, process.env.DB_PATH || "./server/data/portfolio.db"),
  uploadDir: path.resolve(ROOT_DIR, process.env.UPLOAD_DIR || "./uploads"),
  sessionSecret:
    process.env.SESSION_SECRET ||
    "dev-only-fallback-secret-change-in-production-env",
  sessionTtlHours: Math.max(1, Number(process.env.SESSION_TTL_HOURS) || 24),
  cookieSecure: process.env.COOKIE_SECURE === "true",
  allowedOrigin: process.env.ALLOWED_ORIGIN || "http://localhost:5173",
  adminEmail: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || "",
  adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || "",
};
