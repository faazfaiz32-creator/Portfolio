import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Route, Routes, useLocation } from "react-router-dom";
import { PortfolioProvider, usePortfolio } from "./context/PortfolioContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CommandPalette from "./components/CommandPalette";
import HomePage from "./pages/HomePage";
import CaseStudyPage from "./pages/CaseStudyPage";
import ResumePage from "./pages/ResumePage";
import NotFoundPage from "./pages/NotFoundPage";

const AdminPage = React.lazy(() => import("./pages/AdminPage"));

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const { portfolio } = usePortfolio();
  const profile = portfolio.profile;

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const progressFillRef = useRef(null);

  const handleCopyEmail = useCallback(async () => {
    const email = profile.email || "faazfaiz32@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }, [profile.email]);

  useEffect(() => {
    if (isAdminRoute) return undefined;
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) return undefined;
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
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div style={{ padding: "3rem", textAlign: "center", fontFamily: "var(--font-mono)" }}>
            LOADING STUDIO...
          </div>
        }
      >
        <Routes>
          <Route path="/admin/*" element={<AdminPage />} />
        </Routes>
      </Suspense>
    );
  }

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
        <span>COPIED {profile.email}</span>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onCopyEmail={handleCopyEmail}
      />
    </div>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <AppShell />
    </PortfolioProvider>
  );
}
