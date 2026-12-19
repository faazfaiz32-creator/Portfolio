import React from "react";

export default function ResumeSheet({ resumeData }) {
  if (!resumeData || !resumeData.profile) {
    return null;
  }

  const {
    profile,
    resumeConfig: cfg = {},
    summary,
    targetRole,
    skillGroups = [],
    projects = [],
    education = [],
    experience = [],
    certifications = [],
  } = resumeData;

  const contactLinks = [];
  if (cfg.showEmail !== false && profile.email) {
    contactLinks.push({
      key: "email",
      label: profile.email,
      href: `mailto:${profile.email}`,
      external: false,
    });
  }
  if (cfg.showPhone && profile.phone) {
    contactLinks.push({
      key: "phone",
      label: profile.phone,
      href: `tel:${profile.phone}`,
      external: false,
    });
  }
  if (cfg.showGithub !== false && profile.githubUrl) {
    contactLinks.push({
      key: "github",
      label: profile.githubUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
      href: profile.githubUrl,
      external: true,
    });
  }
  if (cfg.showLinkedin !== false && profile.linkedinUrl) {
    contactLinks.push({
      key: "linkedin",
      label: profile.linkedinHandle
        ? `linkedin.com/in/${profile.linkedinHandle}`
        : profile.linkedinUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
      href: profile.linkedinUrl,
      external: true,
    });
  }
  if (cfg.showWebsite && profile.websiteUrl) {
    contactLinks.push({
      key: "website",
      label: profile.websiteUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
      href: profile.websiteUrl,
      external: true,
    });
  }

  return (
    <article className="resume-sheet resume-sheet--ats">
      <header className="resume-sheet-head">
        <div>
          <h1>{profile.name}</h1>
          <p className="resume-role-line">
            {targetRole || profile.role}
            {cfg.showAvailability && profile.availability ? ` · ${profile.availability}` : ""}
          </p>
          {cfg.showLocation !== false && profile.location && (
            <p className="resume-location-line">{profile.location}</p>
          )}
        </div>

        <div className="resume-sheet-contact">
          {contactLinks.map((item) => (
            <a
              key={item.key}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noreferrer" : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>
      </header>

      {cfg.includeSummary !== false && summary && (
        <div className="resume-block">
          <h2>Summary</h2>
          <p className="resume-summary-text">{summary}</p>
        </div>
      )}

      {cfg.includeSkills !== false && skillGroups.length > 0 && (
        <div className="resume-block">
          <h2>Technical Skills</h2>
          {skillGroups.map((group) => (
            <p key={group.category} className="resume-skill-line">
              <strong>{group.category}:</strong> {group.items.join(", ")}
            </p>
          ))}
        </div>
      )}

      {cfg.includeExperience !== false && experience.length > 0 && (
        <div className="resume-block">
          <h2>Experience</h2>
          {experience.map((exp) => (
            <div className="resume-item" key={exp.id || exp.role}>
              <div className="resume-item-head">
                <span>
                  {exp.role} — {exp.company}
                </span>
                <span className="resume-item-meta">{exp.period}</span>
              </div>
              {(exp.employmentType || exp.location) && (
                <p className="resume-item-sub">
                  {[exp.employmentType, exp.location].filter(Boolean).join(" · ")}
                </p>
              )}
              {exp.summary && <p className="resume-item-desc">{exp.summary}</p>}
              {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
                <ul className="resume-list">
                  {exp.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {cfg.includeProjects !== false && projects.length > 0 && (
        <div className="resume-block">
          <h2>Projects</h2>
          {projects.map((project) => (
            <div className="resume-item" key={project.id || project.slug}>
              <div className="resume-item-head">
                <span>
                  {project.name}
                  {project.category ? ` (${project.category})` : ""}
                </span>
                <span className="resume-item-meta">
                  {Array.isArray(project.stack) ? project.stack.join(" · ") : ""}
                </span>
              </div>
              {project.summary && <p className="resume-item-desc">{project.summary}</p>}
              {project.contribution && (
                <p className="resume-item-desc">
                  <strong>Contribution:</strong> {project.contribution}
                </p>
              )}
              {(project.githubUrl || project.liveUrl) && (
                <p className="resume-item-links">
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noreferrer">
                      GitHub: {project.githubUrl.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                  {project.githubUrl && project.liveUrl && "  ·  "}
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noreferrer">
                      Demo: {project.liveUrl.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {cfg.includeEducation !== false && education.length > 0 && (
        <div className="resume-block">
          <h2>Education &amp; Technical Training</h2>
          {education.map((edu) => (
            <div className="resume-item" key={edu.id || edu.title}>
              <div className="resume-item-head">
                <span>
                  {edu.title} — {edu.institution}
                </span>
                <span className="resume-item-meta">{edu.period}</span>
              </div>
              {(edu.subInstitution || edu.location) && (
                <p className="resume-item-sub">
                  {[edu.subInstitution, edu.location].filter(Boolean).join(" · ")}
                </p>
              )}
              {Array.isArray(edu.highlights) && edu.highlights.length > 0 && (
                <ul className="resume-list">
                  {edu.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {cfg.includeCertifications !== false && certifications.length > 0 && (
        <div className="resume-block">
          <h2>Certifications</h2>
          {certifications.map((cert) => (
            <div className="resume-item" key={cert.id || cert.title}>
              <div className="resume-item-head">
                <span>
                  {cert.title} — {cert.issuer}
                </span>
                <span className="resume-item-meta">{cert.issueDate}</span>
              </div>
              {cert.credentialId && (
                <p className="resume-item-sub">Credential ID: {cert.credentialId}</p>
              )}
              {cert.summary && <p className="resume-item-desc">{cert.summary}</p>}
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
