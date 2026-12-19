import React, { useEffect, useState } from "react";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { Link } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";
import ResumeSheet from "../components/ResumeSheet";

export default function ResumePage() {
  const { portfolio } = usePortfolio();
  const [resumeData, setResumeData] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/resume", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setResumeData(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Fallback constructed from portfolio context until /api/resume finishes
  const fallbackData = {
    profile: portfolio.profile,
    resumeConfig: portfolio.resumeConfig || {},
    summary:
      portfolio.resumeConfig?.summaryOverride ||
      portfolio.profile?.positioning ||
      "",
    targetRole:
      portfolio.resumeConfig?.targetRole || portfolio.profile?.role || "",
    skillGroups: (() => {
      const map = new Map();
      for (const s of portfolio.skills || []) {
        if (s.includeInResume === false) continue;
        if (!map.has(s.category)) map.set(s.category, []);
        map.get(s.category).push(s.name);
      }
      return Array.from(map.entries()).map(([category, items]) => ({
        category,
        items,
      }));
    })(),
    projects: (portfolio.projects || []).filter((p) => p.includeInResume !== false),
    education: (portfolio.education || []).filter((e) => e.includeInResume !== false),
    experience: (portfolio.experience || []).filter((e) => e.includeInResume !== false),
    certifications: (portfolio.certifications || []).filter(
      (c) => c.includeInResume !== false
    ),
  };

  return (
    <section className="section-band" style={{ paddingTop: "1rem" }}>
      <div className="container">
        <div className="resume-toolbar">
          <Link to="/" className="back-crumb" style={{ marginBottom: 0 }}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>BACK TO PORTFOLIO</span>
          </Link>

          <div className="resume-toolbar-actions">
            <a href="/api/resume/pdf" download className="btn btn--primary">
              <Download size={15} aria-hidden="true" />
              <span>Download CV (PDF)</span>
            </a>

            <button
              type="button"
              className="btn btn--outline"
              onClick={() => window.print()}
            >
              <Printer size={15} aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>

        <ResumeSheet resumeData={resumeData || fallbackData} />
      </div>
    </section>
  );
}
