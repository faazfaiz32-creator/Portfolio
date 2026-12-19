import React from "react";
import { Award, Briefcase, ExternalLink, GraduationCap, MapPin } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";

export default function JourneySection() {
  const { portfolio } = usePortfolio();
  const education = portfolio.education || [];
  const experience = portfolio.experience || [];
  const certifications = portfolio.certifications || [];

  return (
    <section
      className="section-band section-band--elevated"
      id="journey"
      data-section="journey"
    >
      <div className="container">
        <div className="section-header-bar reveal-fade">
          <span className="section-kicker-accent">04 // EDUCATION &amp; TRAINING</span>
          <span>FOUNDATIONS</span>
        </div>

        <div className="journey-layout">
          <div className="reveal-fade">
            <h2 className="section-title">Academic &amp; Technical Grounding</h2>
            <p className="stack-sub">
              Formal computer applications study paired with focused full-stack
              training in Python, Django, and React.
            </p>
          </div>

          <div className="journey-cards">
            {experience.map((exp) => (
              <article className="edu-card reveal-fade" key={exp.id}>
                <div className="edu-card-top">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                    <Briefcase size={15} aria-hidden="true" />
                    {exp.employmentType || "EXPERIENCE"}
                  </span>
                  <span>{exp.period}</span>
                </div>

                <h3>{exp.role}</h3>
                <p className="edu-institution">{exp.company}</p>
                {exp.location && (
                  <p className="edu-sub">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                      <MapPin size={12} aria-hidden="true" />
                      {exp.location}
                    </span>
                  </p>
                )}

                {exp.summary && (
                  <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                    {exp.summary}
                  </p>
                )}

                {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
                  <ul className="edu-highlights">
                    {exp.highlights.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}

            {education.map((item) => (
              <article className="edu-card reveal-fade" key={item.id}>
                <div className="edu-card-top">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                    {item.kind === "DEGREE" ? (
                      <GraduationCap size={15} aria-hidden="true" />
                    ) : (
                      <Award size={15} aria-hidden="true" />
                    )}
                    {item.kind}
                  </span>
                  <span>{item.period}</span>
                </div>

                <h3>{item.title}</h3>
                <p className="edu-institution">{item.institution}</p>
                <p className="edu-sub">
                  {item.subInstitution}
                  {item.subInstitution && item.location ? " · " : ""}
                  {item.location && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                      <MapPin size={12} aria-hidden="true" />
                      {item.location}
                    </span>
                  )}
                </p>

                {item.summary && (
                  <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                    {item.summary}
                  </p>
                )}

                {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                  <ul className="edu-highlights">
                    {item.highlights.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}

            {certifications.map((cert) => (
              <article className="edu-card reveal-fade" key={cert.id}>
                <div className="edu-card-top">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                    <Award size={15} aria-hidden="true" />
                    CERTIFICATION
                  </span>
                  <span>{cert.issueDate}</span>
                </div>

                <h3>{cert.title}</h3>
                <p className="edu-institution">{cert.issuer}</p>
                {cert.credentialId && (
                  <p className="edu-sub">Credential ID: {cert.credentialId}</p>
                )}

                {cert.summary && (
                  <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                    {cert.summary}
                  </p>
                )}

                {cert.credentialUrl && (
                  <div style={{ marginTop: "0.85rem" }}>
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="back-crumb"
                      style={{ marginBottom: 0, color: "var(--accent)" }}
                    >
                      <span>VERIFY CREDENTIAL</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
