import React, { useMemo, useState } from "react";
import { SKILLS } from "../data/portfolioData";

const CATEGORIES = ["All", "Frontend", "Backend", "Database"];

export default function SkillsSection() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredSkills = useMemo(() => {
    if (selectedCategory === "All") return SKILLS;
    return SKILLS.filter((skill) => skill.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section
      className="section-band section-band--elevated"
      id="skills"
      data-section="skills"
    >
      <div className="container">
        <div className="section-header-bar reveal-fade">
          <span className="section-kicker-accent">02 // TECHNICAL STACK</span>
          <span>VERIFIED CAPABILITIES</span>
        </div>

        <div className="stack-header reveal-fade">
          <div>
            <h2 className="section-title">Tools I Build With</h2>
            <p className="stack-sub">
              Core technologies practiced across my BCA coursework, Python Full Stack
              training, and personal builds.
            </p>
          </div>

          <div
            className="filter-tabs"
            role="tablist"
            aria-label="Filter technologies by discipline"
          >
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`filter-tab ${
                  selectedCategory === category ? "is-active" : ""
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="skills-table" role="list">
          {filteredSkills.map((skill, idx) => (
            <article className="skill-row reveal-fade" key={skill.name} role="listitem">
              <span className="skill-num">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h3 className="skill-name">{skill.name}</h3>
              <span className="skill-cat">{skill.category}</span>
              <p className="skill-app">{skill.application}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
