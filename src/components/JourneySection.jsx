import React from "react";
import { Award, GraduationCap, MapPin } from "lucide-react";
import { EDUCATION_AND_TRAINING } from "../data/portfolioData";

export default function JourneySection() {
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
            {EDUCATION_AND_TRAINING.map((item) => (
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
                  {item.subInstitution} ·{" "}
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                    <MapPin size={12} aria-hidden="true" />
                    {item.location}
                  </span>
                </p>

                <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                  {item.summary}
                </p>

                <ul className="edu-highlights">
                  {item.highlights.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
