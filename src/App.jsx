import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Route, Routes } from "react-router-dom";
import { PROFILE } from "./data/portfolioData";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CommandPalette from "./components/CommandPalette";
import HomePage from "./pages/HomePage";
import CaseStudyPage from "./pages/CaseStudyPage";
import ResumePage from "./pages/ResumePage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const progressFillRef = useRef(null);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let rafId = null;

    const updateProgress = () => {
      rafId = null;
      const doc = document.documentElement;
      const top = window.scrollY || doc.scrollTop;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, top / max));
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div className="scroll-progress-track" aria-hidden="true">
        <div className="scroll-progress-fill" ref={progressFillRef} />
      </div>

      <Navbar
        activeSection={activeSection}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main id="main-content">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onSectionChange={setActiveSection}
                onCopyEmail={handleCopyEmail}
                emailCopied={emailCopied}
              />
            }
          />
          <Route path="/work/:slug" element={<CaseStudyPage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />

      <div
        className={`copy-toast ${emailCopied ? "is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        <Check size={14} aria-hidden="true" />
        <span>COPIED {PROFILE.email}</span>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onCopyEmail={handleCopyEmail}
      />
    </div>
  );
}
