import React from "react";
import { ArrowUpRight, Check, Code2, Copy, Download, FileText, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";

export default function Hero({ onCopyEmail, emailCopied }) {
  const { portfolio } = usePortfolio();
  const PROFILE = portfolio.profile;
  const skills = portfolio.skills || [];
  const coreNames = skills
    .filter((s) => s.level === "Core")
    .slice(0, 4)
    .map((s) => s.name);
  const stackLine =
    coreNames.length > 0
      ? (["React", "Python", "Django", "SQLite"].every((n) =>
          skills.some((s) => s.name === n)
        ) && skills.length <= 8
          ? "React · Python · Django · SQLite"
          : skills.slice(-4).map((s) => s.name).join(" · "))
      : "React · Python · Django · SQLite";
  return (
    <section className="hero-band" id="home" data-section="home">
      <div className="container">
        <div className="hero-layout">
          <div className="hero-copy-col">
            <div className="hero-eyebrow hero-reveal-fade">
              <span className="status-dot" aria-hidden="true" />
              <span>{PROFILE.availability}</span>
            </div>

            <h1 className="hero-headline" aria-label={PROFILE.headlineLines.join(" ")}>
              {PROFILE.headlineLines.map((line, index) => (
                <span className="hero-line-mask" key={line}>
                  <span
                    className={`hero-line-inner ${
                      index >= 2 ? "hero-line-accent" : ""
                    }`}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h1>

            <p className="hero-positioning hero-reveal-fade">
              <strong>{PROFILE.name}</strong> — {PROFILE.positioning}
            </p>

            <div className="hero-cta-row hero-reveal-fade">
              <a className="btn btn--primary" href="#projects">
                <span>Selected Work</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>

              <a className="btn btn--outline" href="/api/resume/pdf" download>
                <Download size={15} aria-hidden="true" />
                <span>Download CV</span>
              </a>

              <Link className="btn btn--outline" to="/resume">
                <FileText size={15} aria-hidden="true" />
                <span>View Resume</span>
              </Link>

              <button
                type="button"
                className="btn btn--outline"
                onClick={onCopyEmail}
              >
                {emailCopied ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )}
                <span>{emailCopied ? "Email Copied" : "Copy Email"}</span>
              </button>
            </div>

            <div className="hero-meta-strip hero-reveal-fade">
              <span className="hero-meta-item">
                <MapPin size={14} aria-hidden="true" />
                {PROFILE.location}
              </span>
              <span className="hero-meta-item">
                <Code2 size={14} aria-hidden="true" />
                {stackLine}
              </span>
            </div>
          </div>

          <div className="hero-portrait-col hero-reveal-fade">
            <div className="portrait-frame">
              <span className="portrait-corner portrait-corner--tl" aria-hidden="true" />
              <span className="portrait-corner portrait-corner--tr" aria-hidden="true" />
              <span className="portrait-corner portrait-corner--bl" aria-hidden="true" />
              <span className="portrait-corner portrait-corner--br" aria-hidden="true" />

              <div className="portrait-curtain">
                <img
                  className="portrait-photo parallax-portrait"
                  src={PROFILE.portrait.src}
                  width={PROFILE.portrait.width}
                  height={PROFILE.portrait.height}
                  alt={PROFILE.portrait.alt}
                  fetchPriority="high"
                />
              </div>
            </div>

            <div className="portrait-caption">
              <span>PORTRAIT // {PROFILE.name}</span>
              <span>BCA 2023–2026</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
