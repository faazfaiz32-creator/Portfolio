import React from "react";
import { Link } from "react-router-dom";
import { PROFILE } from "../data/portfolioData";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <span>
          {PROFILE.name} — {PROFILE.location}
        </span>

        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/resume">Resume</Link>
          <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </div>

        <button
          type="button"
          className="back-top-link"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          style={{ background: "none", border: 0, padding: 0 }}
        >
          BACK TO TOP ↑
        </button>
      </div>
    </footer>
  );
}
