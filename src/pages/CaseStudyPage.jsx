import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, Github } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";
import ProjectPreview from "../components/ProjectPreview";
import NotFoundPage from "./NotFoundPage";

export default function CaseStudyPage() {
  const { slug } = useParams();
  const { portfolio, loading } = usePortfolio();
  const projects = portfolio.projects || [];
  const projectIndex = projects.findIndex((p) => p.slug === slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [slug]);

  if (projectIndex === -1) {
    if (loading) {
      return (
        <section className="section-band">
          <div className="container">
            <p className="hero-positioning">Loading case study...</p>
          </div>
        </section>
      );
    }
    return <NotFoundPage />;
  }

  const project = projects[projectIndex];
  const nextProject = projects[(projectIndex + 1) % projects.length];
  const cs = project.caseStudy || {};
  const hasBreakdown =
    cs.overview ||
    project.problem ||
    cs.process ||
    cs.architecture ||
    project.contribution ||
    (Array.isArray(cs.challenges) && cs.challenges.length > 0) ||
    (Array.isArray(cs.solutions) && cs.solutions.length > 0) ||
    cs.outcome;

  return (
    <article>
      <section className="case-hero">
        <div className="container">
          <Link to="/#projects" className="back-crumb">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>BACK TO SELECTED WORK</span>
          </Link>

          <div className="project-meta-line" style={{ marginBottom: "0.75rem" }}>
            <span>
              {project.number} // {project.category}
            </span>
            <span className="project-status-pill">{project.status}</span>
          </div>

          <h1 className="hero-headline" style={{ marginBottom: "1.25rem" }}>
            {project.name}
          </h1>

          <p className="hero-positioning" style={{ marginBottom: "2rem" }}>
            {project.summary}
          </p>

          {(project.githubUrl || project.liveUrl) && (
            <div className="project-cta-row" style={{ marginBottom: "2rem" }}>
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary"
                >
                  <Github size={15} aria-hidden="true" />
                  <span>View Repository</span>
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--outline"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  <span>Live Demo</span>
                </a>
              )}
            </div>
          )}

          <div style={{ marginTop: "2rem" }}>
            <ProjectPreview
              type={project.previewType}
              projectName={project.name}
              imageUrl={project.imageUrl}
              category={project.category}
              stack={project.stack}
              summary={project.summary}
            />
          </div>

          <div className="case-meta-grid">
            <div className="case-meta-cell">
              <small>CATEGORY</small>
              <strong>{project.category}</strong>
            </div>
            <div className="case-meta-cell">
              <small>STATUS</small>
              <strong>{project.status}</strong>
            </div>
            <div className="case-meta-cell">
              <small>ROLE</small>
              <strong>Design &amp; Development</strong>
            </div>
            <div className="case-meta-cell">
              <small>PRIMARY STACK</small>
              <strong>{(project.stack || []).join(" · ")}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section-band section-band--elevated">
        <div className="container">
          {hasBreakdown && (
            <div className="case-body-grid">
              <div>
                <h2 className="section-title" style={{ fontSize: "clamp(1.5rem, 2.5vw, 2rem)" }}>
                  Engineering Breakdown
                </h2>
                <p className="stack-sub">
                  Purpose, technical structure, challenges addressed, and key
                  capabilities implemented.
                </p>

                {Array.isArray(project.features) && project.features.length > 0 && (
                  <div style={{ marginTop: "2rem" }}>
                    <small
                      style={{
                        display: "block",
                        fontFamily: "var(--font-mono)",
                        fontSize: "var(--text-xs)",
                        color: "var(--accent)",
                        marginBottom: "0.75rem",
                      }}
                    >
                      KEY FEATURES
                    </small>
                    <ul className="edu-highlights" style={{ paddingLeft: "1.1rem" }}>
                      {project.features.map((feat) => (
                        <li key={feat}>{feat}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div>
                {(cs.overview || project.problem) && (
                  <div className="case-section-block">
                    <h2>01. Overview &amp; Problem</h2>
                    {cs.overview && <p>{cs.overview}</p>}
                    {project.problem && <p>{project.problem}</p>}
                  </div>
                )}

                {cs.process && (
                  <div className="case-section-block">
                    <h2>02. Design &amp; Build Process</h2>
                    <p>{cs.process}</p>
                  </div>
                )}

                {(cs.architecture || project.contribution) && (
                  <div className="case-section-block">
                    <h2>03. Technical Architecture</h2>
                    {cs.architecture && <p>{cs.architecture}</p>}
                    {project.contribution && (
                      <p>
                        <strong>My Contribution:</strong> {project.contribution}
                      </p>
                    )}
                  </div>
                )}

                {((Array.isArray(cs.challenges) && cs.challenges.length > 0) ||
                  (Array.isArray(cs.solutions) && cs.solutions.length > 0)) && (
                  <div className="case-section-block">
                    <h2>04. Challenges &amp; Solutions</h2>
                    <ul className="edu-highlights">
                      {(cs.challenges || []).map((item) => (
                        <li key={item}>
                          <strong>Challenge:</strong> {item}
                        </li>
                      ))}
                      {(cs.solutions || []).map((item) => (
                        <li key={item}>
                          <strong>Solution:</strong> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {cs.outcome && (
                  <div className="case-section-block">
                    <h2>05. Result &amp; Takeaways</h2>
                    <p>{cs.outcome}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {projects.length > 1 && (
            <div className="case-next-band">
              <div>
                <small
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--text-xs)",
                    color: "var(--text-muted)",
                  }}
                >
                  NEXT CASE STUDY
                </small>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "1.5rem",
                    margin: "0.35rem 0 0",
                  }}
                >
                  {nextProject.number} // {nextProject.name}
                </h3>
              </div>

              <Link to={`/work/${nextProject.slug}`} className="btn btn--primary">
                <span>Explore {nextProject.name}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>
    </article>
  );
}
