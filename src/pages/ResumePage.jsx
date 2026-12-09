import React, { useEffect } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { Link } from "react-router-dom";
import {
  EDUCATION_AND_TRAINING,
  PROFILE,
  PROJECTS,
  SKILLS,
} from "../data/portfolioData";

export default function ResumePage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  return (
    <section className="section-band" style={{ paddingTop: "1rem" }}>
      <div className="container">
        <div className="resume-toolbar">
          <Link to="/" className="back-crumb" style={{ marginBottom: 0 }}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>BACK TO PORTFOLIO</span>
          </Link>

          <button
            type="button"
            className="btn btn--primary"
            onClick={() => window.print()}
          >
            <Printer size={15} aria-hidden="true" />
            <span>Print / Save as PDF</span>
          </button>
        </div>

        <article className="resume-sheet">
          <header className="resume-sheet-head">
            <div>
              <h1>{PROFILE.name}</h1>
              <p style={{ margin: 0, fontWeight: 600 }}>
                {PROFILE.role} · {PROFILE.availability}
              </p>
              <p style={{ margin: "0.25rem 0 0", color: "var(--text-on-ivory-muted)" }}>
                {PROFILE.location}
              </p>
            </div>

            <div className="resume-sheet-contact">
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
                {PROFILE.githubUrl.replace("https://", "")}
              </a>
              <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">
                linkedin.com/in/{PROFILE.linkedinHandle}
              </a>
            </div>
          </header>

          <div className="resume-block">
            <h2>Summary</h2>
            <p style={{ margin: 0, color: "var(--text-on-ivory-muted)" }}>
              {PROFILE.positioning}
            </p>
          </div>

          <div className="resume-block">
            <h2>Education &amp; Technical Training</h2>
            {EDUCATION_AND_TRAINING.map((edu) => (
              <div className="resume-item" key={edu.id}>
                <div className="resume-item-head">
                  <span>
                    {edu.title} — {edu.institution}
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.8125rem" }}>
                    {edu.period}
                  </span>
                </div>
                <p style={{ margin: "0.2rem 0 0.4rem" }}>
                  {edu.subInstitution} · {edu.location}
                </p>
                <ul style={{ margin: 0, paddingLeft: "1.15rem" }}>
                  {edu.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="resume-block">
            <h2>Technical Skills</h2>
            <p style={{ margin: "0 0 0.35rem", color: "var(--text-on-ivory-muted)" }}>
              <strong>Frontend:</strong>{" "}
              {SKILLS.filter((s) => s.category === "Frontend")
                .map((s) => s.name)
                .join(", ")}
            </p>
            <p style={{ margin: "0 0 0.35rem", color: "var(--text-on-ivory-muted)" }}>
              <strong>Backend:</strong>{" "}
              {SKILLS.filter((s) => s.category === "Backend")
                .map((s) => s.name)
                .join(", ")}
            </p>
            <p style={{ margin: 0, color: "var(--text-on-ivory-muted)" }}>
              <strong>Database:</strong>{" "}
              {SKILLS.filter((s) => s.category === "Database")
                .map((s) => s.name)
                .join(", ")}
            </p>
          </div>

          <div className="resume-block">
            <h2>Projects</h2>
            {PROJECTS.map((project) => (
              <div className="resume-item" key={project.slug}>
                <div className="resume-item-head">
                  <span>
                    {project.name} ({project.category})
                  </span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.8125rem" }}>
                    {project.stack.join(" · ")}
                  </span>
                </div>
                <p style={{ margin: "0.25rem 0 0.4rem" }}>{project.summary}</p>
                <p style={{ margin: 0 }}>
                  <strong>Contribution:</strong> {project.contribution}
                </p>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
