import React from "react";
import { ArrowUpRight, Check, Copy, Download, FileText, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";

export default function ContactSection({ onCopyEmail, emailCopied }) {
  const { portfolio } = usePortfolio();
  const PROFILE = portfolio.profile;
  const CONTACT_LINKS = portfolio.socialLinks || [];
  return (
    <section
      className="section-band section-band--ivory"
      id="contact"
      data-section="contact"
    >
      <div className="container">
        <div className="section-header-bar reveal-fade">
          <span className="section-kicker-accent">05 // CONTACT</span>
          <span>NEXT CONVERSATION</span>
        </div>

        <div className="contact-layout">
          <div className="reveal-fade">
            <div
              className="hero-eyebrow"
              style={{ color: "var(--text-on-ivory-muted)", marginBottom: "0.5rem" }}
            >
              <span
                className="status-dot"
                style={{ background: "#111114" }}
                aria-hidden="true"
              />
              <span>{PROFILE.availability}</span>
            </div>

            <h2 className="contact-headline">
              Let&apos;s build dependable software together.
            </h2>

            <p className="contact-copy">
              Available for junior full-stack developer opportunities, internships,
              and collaborative web builds. Reach out directly by email or review
              my resume and repositories.
            </p>

            <div className="hero-cta-row" style={{ marginBottom: 0 }}>
              <a
                className="btn btn--ivory-dark"
                href={`mailto:${PROFILE.email}`}
              >
                <Mail size={15} aria-hidden="true" />
                <span>Send Email</span>
              </a>

              <button
                type="button"
                className="btn btn--ivory-outline"
                onClick={onCopyEmail}
              >
                {emailCopied ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )}
                <span>{emailCopied ? "Copied" : "Copy Email"}</span>
              </button>

              <Link className="btn btn--ivory-outline" to="/resume">
                <FileText size={15} aria-hidden="true" />
                <span>Resume / CV</span>
              </Link>

              <a className="btn btn--ivory-outline" href="/api/resume/pdf" download>
                <Download size={15} aria-hidden="true" />
                <span>Download CV</span>
              </a>
            </div>
          </div>

          <div className="contact-links-list reveal-fade">
            {CONTACT_LINKS.map((item) => (
              <a
                key={item.id || item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noreferrer" : undefined}
                className="contact-link-row"
              >
                <div>
                  <span className="contact-link-label">{item.label}</span>
                  <strong className="contact-link-value">{item.value}</strong>
                  <span className="contact-link-desc">{item.description}</span>
                </div>
                <ArrowUpRight size={20} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
