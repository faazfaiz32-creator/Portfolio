import React from "react";
import { ArrowUpRight, BookOpen, ExternalLink, Github } from "lucide-react";
import { Link } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";
import ProjectPreview from "./ProjectPreview";

export default function ProjectsSection() {
  const { portfolio } = usePortfolio();
  const projects = portfolio.projects || [];

  return (
    <section className="section-band" id="projects" data-section="projects">
      <div className="container">
        <div className="section-header-bar reveal-fade">
          <span className="section-kicker-accent">03 // SELECTED WORK</span>
          <span>CASE STUDIES &amp; BUILDS</span>
        </div>

        <div className="projects-intro-row reveal-fade">
          <div>
            <h2 className="section-title">Featured Projects</h2>
            <p className="stack-sub">
              Each build focuses on solving a clear problem with clean structure,
              readable code, and intentional user flows.
            </p>
          </div>

          <div className="projects-count">
            <strong>{String(projects.length).padStart(2, "0")}</strong>
            <span>DOCUMENTED BUILDS</span>
          </div>
        </div>

        <div className="projects-showcase-list">
          {projects.map((project, index) => (
            <article
              key={project.id || project.slug}
              className={`project-showcase reveal-fade ${
                index % 2 === 1 ? "project-showcase--reversed" : ""
              }`}
            >
              <div className="project-showcase-media parallax-media">
                <ProjectPreview
                  type={project.previewType}
                  projectName={project.name}
                  imageUrl={project.imageUrl}
                  category={project.category}
                  stack={project.stack}
                  summary={project.summary}
                />
              </div>

              <div className="project-showcase-body">
                <div className="project-meta-line">
                  <span>
                    {project.number} // {project.category}
                  </span>
                  <span className="project-status-pill">
                    {project.status || (project.isFeatured ? "Featured Build" : "Project")}
                  </span>
                </div>

                <h3 className="project-title">{project.name}</h3>
                <p className="project-summary">{project.summary}</p>

                {(project.problem || project.contribution) && (
                  <div className="project-detail-blocks">
                    {project.problem && (
                      <p>
                        <strong>Problem:</strong> {project.problem}
                      </p>
                    )}
                    {project.contribution && (
                      <p>
                        <strong>Contribution:</strong> {project.contribution}
                      </p>
                    )}
                  </div>
                )}

                {Array.isArray(project.stack) && project.stack.length > 0 && (
                  <div className="tag-list">
                    {project.stack.map((tech) => (
                      <span className="tag-chip" key={tech}>
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="project-cta-row">
                  <Link
                    to={`/work/${project.slug}`}
                    className="btn btn--primary"
                  >
                    <BookOpen size={15} aria-hidden="true" />
                    <span>Read Case Study</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>

                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--outline"
                    >
                      <Github size={15} aria-hidden="true" />
                      <span>GitHub</span>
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
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
