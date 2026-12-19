import React from "react";
import { usePortfolio } from "../context/PortfolioContext";

export default function AboutSection() {
  const { portfolio } = usePortfolio();
  const ABOUT = portfolio.about;
  return (
    <section
      className="section-band section-band--ivory"
      id="about"
      data-section="about"
    >
      <div className="container">
        <div className="section-header-bar reveal-fade">
          <span className="section-kicker-accent">{ABOUT.kicker}</span>
          <span>ENGINEERING APPROACH</span>
        </div>

        <div className="about-grid">
          <div className="about-sticky-col reveal-fade">
            <h2 className="section-title">{ABOUT.headline}</h2>
          </div>

          <div className="about-copy">
            <p className="about-lead reveal-fade">{ABOUT.lead}</p>

            {ABOUT.paragraphs.map((paragraph, idx) => (
              <p className="reveal-fade" key={idx}>
                {paragraph}
              </p>
            ))}

            <div className="pillars-list">
              {ABOUT.pillars.map((pillar) => (
                <article className="pillar-row reveal-fade" key={pillar.index}>
                  <span className="pillar-index">{pillar.index}</span>
                  <div className="pillar-content">
                    <h3>{pillar.label}</h3>
                    <p>{pillar.detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
