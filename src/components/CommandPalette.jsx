import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Copy, CornerDownLeft, FileText, Search, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";

export default function CommandPalette({ open, onClose, onCopyEmail }) {
  const { portfolio } = usePortfolio();
  const PROFILE = portfolio.profile;
  const PROJECTS = portfolio.projects || [];
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const items = useMemo(() => {
    const goToSection = (sectionId) => {
      if (location.pathname !== "/") {
        navigate(`/#${sectionId}`);
      } else {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth" });
      }
      onClose();
    };

    return [
      {
        id: "about",
        group: "SECTION",
        label: "About & Engineering Approach",
        run: () => goToSection("about"),
      },
      {
        id: "skills",
        group: "SECTION",
        label: "Technical Stack",
        run: () => goToSection("skills"),
      },
      {
        id: "projects",
        group: "SECTION",
        label: "Featured Projects",
        run: () => goToSection("projects"),
      },
      {
        id: "journey",
        group: "SECTION",
        label: "Education & Training",
        run: () => goToSection("journey"),
      },
      {
        id: "contact",
        group: "SECTION",
        label: "Contact & Links",
        run: () => goToSection("contact"),
      },
      ...PROJECTS.map((project) => ({
        id: `case-${project.slug}`,
        group: "CASE STUDY",
        label: `${project.name} (${project.category})`,
        icon: ArrowUpRight,
        run: () => {
          navigate(`/work/${project.slug}`);
          onClose();
        },
      })),
      {
        id: "resume",
        group: "PAGE",
        label: "Open Printable Resume / CV",
        icon: FileText,
        run: () => {
          navigate("/resume");
          onClose();
        },
      },
      {
        id: "copy-email",
        group: "ACTION",
        label: `Copy Email (${PROFILE.email})`,
        icon: Copy,
        run: () => {
          onCopyEmail();
          onClose();
        },
      },
      {
        id: "github",
        group: "EXTERNAL",
        label: `Open GitHub (${PROFILE.githubHandle})`,
        icon: ArrowUpRight,
        run: () => {
          window.open(PROFILE.githubUrl, "_blank", "noreferrer");
          onClose();
        },
      },
      {
        id: "linkedin",
        group: "EXTERNAL",
        label: "Open LinkedIn Profile",
        icon: ArrowUpRight,
        run: () => {
          window.open(PROFILE.linkedinUrl, "_blank", "noreferrer");
          onClose();
        },
      },
    ];
  }, [PROJECTS, PROFILE, location.pathname, navigate, onClose, onCopyEmail]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => (filtered.length ? (s + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) =>
          filtered.length ? (s - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[selected]) {
        e.preventDefault();
        filtered[selected].run();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [filtered, onClose, open, selected]);

  if (!open) return null;

  return (
    <div
      className="palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation palette"
      onClick={onClose}
    >
      <div className="palette-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="palette-search-row">
          <Search size={16} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
            }}
            placeholder="Jump to section, case study, resume, or action..."
            aria-label="Search navigation commands"
          />
          <button
            type="button"
            className="palette-close-btn"
            onClick={onClose}
            aria-label="Close quick navigation"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="palette-results" role="listbox">
          {filtered.length === 0 ? (
            <div style={{ padding: "1.25rem", color: "var(--text-muted)", fontSize: "0.875rem" }}>
              No matching results.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon || CornerDownLeft;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={idx === selected}
                  className={`palette-option ${
                    idx === selected ? "is-selected" : ""
                  }`}
                  onMouseEnter={() => setSelected(idx)}
                  onClick={item.run}
                >
                  <span className="palette-group">{item.group}</span>
                  <span className="palette-label">{item.label}</span>
                  <Icon size={14} aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>

        <div className="palette-footer">
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
