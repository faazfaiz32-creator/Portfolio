import React, { useMemo, useState } from "react";
import { usePortfolio } from "../context/PortfolioContext";
import SkillIcon from "./SkillIcon";

const BASE_CATEGORIES = ["Frontend", "Backend", "Database"];

export default function SkillsSection() {
  const { portfolio } = usePortfolio();
  const skills = portfolio.skills || [];
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const present = new Set(skills.map((s) => s.category).filter(Boolean));
    const ordered = BASE_CATEGORIES.filter((c) => present.has(c));
    for (const cat of present) {
      if (!ordered.includes(cat)) ordered.push(cat);
    }
    return ["All", ...ordered];
  }, [skills]);

  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : "All";

  const filteredSkills = useMemo(() => {
    if (activeCategory === "All") return skills;
    return skills.filter((skill) => skill.category === activeCategory);
  }, [activeCategory, skills]);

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
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`filter-tab ${
                  activeCategory === category ? "is-active" : ""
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
            <article
              className="skill-row reveal-fade"
              key={skill.id || skill.name}
              role="listitem"
            >
              <span className="skill-num">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h3 className="skill-name">
                <span className="skill-name-inner">
                  <SkillIcon name={skill.icon} size={17} />
                  <span>{skill.name}</span>
                </span>
              </h3>
              <span className="skill-cat">{skill.category}</span>
              <p className="skill-app">{skill.application}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
