import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Send,
  User,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { adminApi } from "../admin/adminApi";
import AdminLogin from "../admin/AdminLogin";
import ConfirmModal from "../admin/ConfirmModal";
import ProfileAboutEditor from "../admin/ProfileAboutEditor";
import SkillsManager from "../admin/SkillsManager";
import ProjectsManager from "../admin/ProjectsManager";
import JourneyLinksManager from "../admin/JourneyLinksManager";
import ResumeManager from "../admin/ResumeManager";
import { usePortfolio } from "../context/PortfolioContext";
import "../styles/admin.css";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile & About", icon: User },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "links", label: "Social Links", icon: Link2 },
  { id: "resume", label: "Resume & PDF", icon: FileText },
];

export default function AdminPage() {
  const { refreshPortfolio } = usePortfolio();
  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [content, setContent] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmState, setConfirmState] = useState({ open: false });
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [publishingAll, setPublishingAll] = useState(false);

  const notify = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const loadContent = useCallback(
    async (alsoRefreshPublic = false) => {
      const data = await adminApi.getContent();
      setContent(data);
      if (alsoRefreshPublic) {
        await refreshPortfolio();
      }
    },
    [refreshPortfolio]
  );

  useEffect(() => {
    let active = true;
    adminApi
      .getSession()
      .then(async (res) => {
        if (!active) return;
        if (res.authenticated) {
          setAdminUser(res.admin);
          await loadContent(false);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, [loadContent]);

  const handleLoginSuccess = async (admin) => {
    setAdminUser(admin);
    await loadContent(false);
    notify(`Signed in as ${admin.email}`);
  };

  const handleLogout = async () => {
    await adminApi.logout();
    setAdminUser(null);
    setContent(null);
    notify("Signed out.");
  };

  const stats = useMemo(() => {
    if (!content) return null;
    const sections = [
      ["Skills", content.items.skill || []],
      ["Projects", content.items.project || []],
      ["Experience", content.items.experience || []],
      ["Education", content.items.education || []],
      ["Certifications", content.items.certification || []],
      ["Social Links", content.items.social_link || []],
    ];

    let pendingCount = 0;
    Object.values(content.singletons || {}).forEach((s) => {
      if (s.hasUnpublishedChanges) pendingCount += 1;
    });
    sections.forEach(([, list]) => {
      list.forEach((item) => {
        if (!item.isPublished || item.hasUnpublishedChanges) pendingCount += 1;
      });
    });

    return { sections, pendingCount };
  }, [content]);

  const handlePublishAll = async () => {
    setPublishingAll(true);
    try {
      const updated = await adminApi.publishAll();
      setContent(updated);
      await refreshPortfolio();
      notify("All pending drafts and changes are now live.");
    } catch (err) {
      notify(err.message || "Failed to publish all changes.", "error");
    } finally {
      setPublishingAll(false);
    }
  };

  const openConfirm = (opts) => {
    setConfirmState({ open: true, ...opts });
  };

  const handleConfirmOk = async () => {
    if (!confirmState.onConfirm) return;
    setConfirmBusy(true);
    try {
      await confirmState.onConfirm();
      setConfirmState({ open: false });
    } catch (err) {
      notify(err.message || "Action failed.", "error");
    } finally {
      setConfirmBusy(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="admin-login-shell">
        <p style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
          CHECKING SESSION...
        </p>
      </div>
    );
  }

  if (!adminUser) {
    return <AdminLogin onSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <button
            type="button"
            className="admin-icon-btn admin-mobile-menu-btn"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label={mobileNavOpen ? "Close admin menu" : "Open admin menu"}
          >
            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <Link to="/" className="brand-link">
            <span className="brand-mark" aria-hidden="true">
              F<span className="brand-mark-dot" />
            </span>
            <span className="brand-text">
              <strong>PORTFOLIO STUDIO</strong>
              <small>{adminUser.email}</small>
            </span>
          </Link>
        </div>

        <div className="admin-topbar-actions">
          {stats && stats.pendingCount > 0 && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={publishingAll}
              onClick={handlePublishAll}
            >
              <Send size={14} aria-hidden="true" />
              <span>
                {publishingAll
                  ? "Publishing..."
                  : `Publish All (${stats.pendingCount})`}
              </span>
            </button>
          )}

          <Link to="/" className="btn btn--outline btn--sm">
            <ExternalLink size={14} aria-hidden="true" />
            <span className="admin-hide-xs">View Portfolio</span>
          </Link>

          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={handleLogout}
          >
            <LogOut size={14} aria-hidden="true" />
            <span className="admin-hide-xs">Logout</span>
          </button>
        </div>
      </header>

      <div className="admin-body">
        <aside className={`admin-sidebar ${mobileNavOpen ? "is-open" : ""}`}>
          <nav aria-label="Admin sections" className="admin-nav">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-nav-item ${
                    activeTab === tab.id ? "is-active" : ""
                  }`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileNavOpen(false);
                  }}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="admin-main">
          {!content ? (
            <p style={{ color: "var(--text-muted)" }}>Loading dashboard...</p>
          ) : (
            <>
              {activeTab === "overview" && stats && (
                <div className="admin-stack">
                  <div className="admin-toolbar">
                    <div>
                      <h1 className="admin-section-heading">Dashboard Overview</h1>
                      <p className="admin-card-sub">
                        Manage your portfolio content, preview drafts privately, and
                        keep your ATS resume synced.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn--outline btn--sm"
                      onClick={() => setActiveTab("resume")}
                    >
                      <FileText size={14} aria-hidden="true" />
                      <span>Preview &amp; Download CV</span>
                    </button>
                  </div>

                  {stats.pendingCount > 0 && (
                    <div className="admin-alert admin-alert--warn">
                      <span>
                        You have <strong>{stats.pendingCount}</strong> unpublished
                        draft(s) or pending edits. Public visitors cannot see drafts
                        until published.
                      </span>
                      <button
                        type="button"
                        className="btn btn--primary btn--xs"
                        onClick={handlePublishAll}
                        disabled={publishingAll}
                      >
                        Publish All Now
                      </button>
                    </div>
                  )}

                  <div className="admin-kpi-grid">
                    {stats.sections.map(([label, list]) => {
                      const pubCount = list.filter((i) => i.isPublished).length;
                      const draftCount = list.length - pubCount;
                      const tabMap = {
                        Skills: "skills",
                        Projects: "projects",
                        Experience: "experience",
                        Education: "education",
                        Certifications: "certifications",
                        "Social Links": "links",
                      };
                      return (
                        <button
                          type="button"
                          key={label}
                          className="admin-kpi-card"
                          onClick={() => setActiveTab(tabMap[label])}
                        >
                          <span className="admin-kpi-label">{label}</span>
                          <strong className="admin-kpi-value">{pubCount}</strong>
                          <span className="admin-kpi-meta">
                            Published{draftCount > 0 ? ` · ${draftCount} Draft` : ""}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <section className="admin-card">
                    <h3>Quick Actions</h3>
                    <div className="admin-quick-actions">
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() => setActiveTab("skills")}
                      >
                        Manage Skills
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() => setActiveTab("projects")}
                      >
                        Manage Projects
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() => setActiveTab("profile")}
                      >
                        Edit Profile &amp; About
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() => setActiveTab("resume")}
                      >
                        Configure &amp; Preview Resume
                      </button>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === "profile" && (
                <ProfileAboutEditor
                  profileSingleton={content.singletons.profile}
                  aboutSingleton={content.singletons.about}
                  onReload={loadContent}
                  notify={notify}
                  onConfirmAction={openConfirm}
                />
              )}

              {activeTab === "skills" && (
                <SkillsManager
                  items={content.items.skill}
                  onReload={loadContent}
                  notify={notify}
                  onConfirmAction={openConfirm}
                />
              )}

              {activeTab === "projects" && (
                <ProjectsManager
                  items={content.items.project}
                  onReload={loadContent}
                  notify={notify}
                  onConfirmAction={openConfirm}
                />
              )}

              {activeTab === "experience" && (
                <JourneyLinksManager
                  key="experience"
                  section="experience"
                  items={content.items.experience}
                  onReload={loadContent}
                  notify={notify}
                  onConfirmAction={openConfirm}
                />
              )}

              {activeTab === "education" && (
                <JourneyLinksManager
                  key="education"
                  section="education"
                  items={content.items.education}
                  onReload={loadContent}
                  notify={notify}
                  onConfirmAction={openConfirm}
                />
              )}

              {activeTab === "certifications" && (
                <JourneyLinksManager
                  key="certification"
                  section="certification"
                  items={content.items.certification}
                  onReload={loadContent}
                  notify={notify}
                  onConfirmAction={openConfirm}
                />
              )}

              {activeTab === "links" && (
                <JourneyLinksManager
                  key="social_link"
                  section="social_link"
                  items={content.items.social_link}
                  onReload={loadContent}
                  notify={notify}
                  onConfirmAction={openConfirm}
                />
              )}

              {activeTab === "resume" && (
                <ResumeManager
                  content={content}
                  onReload={loadContent}
                  notify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        danger={confirmState.danger !== false}
        busy={confirmBusy}
        onConfirm={handleConfirmOk}
        onCancel={() => setConfirmState({ open: false })}
      />

      {toast && (
        <div
          className={`copy-toast is-visible ${
            toast.type === "error" ? "admin-toast--error" : ""
          }`}
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 size={14} aria-hidden="true" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
