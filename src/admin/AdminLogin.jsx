import React, { useState } from "react";
import { ArrowLeft, Lock, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import { adminApi } from "./adminApi";

export default function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await adminApi.login(email, password);
      onSuccess(res.admin);
    } catch (err) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-shell">
      <div className="admin-login-card">
        <div className="admin-login-kicker">
          <Lock size={14} aria-hidden="true" />
          <span>PRIVATE ADMIN ACCESS</span>
        </div>

        <h1 className="admin-login-title">Portfolio Studio</h1>
        <p className="admin-login-sub">
          Sign in with your authorized admin account to manage skills, projects,
          profile details, and your ATS resume.
        </p>

        {error && (
          <div className="admin-alert admin-alert--error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-form">
          <label className="admin-field">
            <span>Admin Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="username"
              required
            />
          </label>

          <label className="admin-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              autoComplete="current-password"
              required
            />
          </label>

          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting}
            style={{ width: "100%", marginTop: "0.5rem" }}
          >
            <LogIn size={16} aria-hidden="true" />
            <span>{submitting ? "Signing in..." : "Sign In to Dashboard"}</span>
          </button>
        </form>

        <div className="admin-login-footer">
          <Link to="/" className="back-crumb" style={{ marginBottom: 0 }}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>RETURN TO PUBLIC PORTFOLIO</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
