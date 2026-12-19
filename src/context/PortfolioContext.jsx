import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  ABOUT,
  CONTACT_LINKS,
  EDUCATION_AND_TRAINING,
  PROFILE,
  PROJECTS,
  SKILLS,
} from "../data/portfolioData";

const FALLBACK_PORTFOLIO = {
  profile: PROFILE,
  about: ABOUT,
  skills: SKILLS,
  projects: PROJECTS,
  education: EDUCATION_AND_TRAINING,
  experience: [],
  certifications: [],
  socialLinks: CONTACT_LINKS,
  resumeConfig: {},
};

const PortfolioContext = createContext({
  portfolio: FALLBACK_PORTFOLIO,
  loading: false,
  loadedFromApi: false,
  refreshPortfolio: async () => {},
});

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(FALLBACK_PORTFOLIO);
  const [loading, setLoading] = useState(true);
  const [loadedFromApi, setLoadedFromApi] = useState(false);

  const refreshPortfolio = useCallback(async () => {
    try {
      const res = await fetch("/api/portfolio", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.profile && data.profile.name) {
        setPortfolio({
          profile: data.profile,
          about: data.about || FALLBACK_PORTFOLIO.about,
          skills: Array.isArray(data.skills) ? data.skills : [],
          projects: Array.isArray(data.projects) ? data.projects : [],
          education: Array.isArray(data.education) ? data.education : [],
          experience: Array.isArray(data.experience) ? data.experience : [],
          certifications: Array.isArray(data.certifications)
            ? data.certifications
            : [],
          socialLinks: Array.isArray(data.socialLinks) ? data.socialLinks : [],
          resumeConfig: data.resumeConfig || {},
        });
        setLoadedFromApi(true);
      }
    } catch {
      // Keep fallback data if API is temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  return (
    <PortfolioContext.Provider
      value={{ portfolio, loading, loadedFromApi, refreshPortfolio }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}
