import React from "react";
import { Command, FileText, Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";

const NAV_LINKS = [
  { id: "about", num: "01", label: "About" },
  { id: "skills", num: "02", label: "Stack" },
  { id: "projects", num: "03", label: "Work" },
  { id: "journey", num: "04", label: "Education" },
  { id: "contact", num: "05", label: "Contact" },
];

export default function Navbar({
  activeSection,
  menuOpen,
  setMenuOpen,
  onOpenPalette,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { portfolio } = usePortfolio();
  const PROFILE = portfolio.profile;

  const handleSectionClick = (e, sectionId) => {
    e.preventDefault();
    setMenuOpen(false);
    if (location.pathname !== "/") {
      navigate(`/#${sectionId}`);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link
          className="brand-link"
          to="/"
          onClick={() => {
            setMenuOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            F<span className="brand-mark-dot" />
          </span>
          <span className="brand-text">
            <strong>{PROFILE.name}</strong>
            <small>{PROFILE.role.toUpperCase()}</small>
          </span>
        </Link>

        <nav
          id="primary-navigation"
          className={`primary-nav ${menuOpen ? "is-open" : ""}`}
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              location.pathname === "/" && activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`/#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                className={`nav-link ${isActive ? "is-active" : ""}`}
              >
                <span className="nav-link-num">{item.num}</span>
                {item.label}
              </a>
            );
          })}

          <Link
            to="/resume"
            onClick={() => setMenuOpen(false)}
            className={`nav-link ${
              location.pathname === "/resume" ? "is-active" : ""
            }`}
          >
            <span className="nav-link-num">06</span>
            Resume
          </Link>

          <a
            href={`mailto:${PROFILE.email}`}
            className="btn btn--primary nav-mobile-only"
            onClick={() => setMenuOpen(false)}
          >
            Contact Faiz
          </a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="cmd-btn"
            onClick={onOpenPalette}
            aria-label="Open quick navigation palette (Ctrl+K)"
            title="Quick navigation (Ctrl+K)"
          >
            <Command size={13} aria-hidden="true" />
            <span>K</span>
          </button>

          <Link
            to="/resume"
            className="btn btn--outline header-resume-btn"
          >
            <FileText size={14} aria-hidden="true" />
            <span>CV</span>
          </Link>

          <button
            type="button"
            className="menu-toggle-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
          >
            {menuOpen ? (
              <X size={18} aria-hidden="true" />
            ) : (
              <Menu size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
