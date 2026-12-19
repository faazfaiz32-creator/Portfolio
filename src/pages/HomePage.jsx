import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocation } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";
import Hero from "../components/Hero";
import AboutSection from "../components/AboutSection";
import SkillsSection from "../components/SkillsSection";
import ProjectsSection from "../components/ProjectsSection";
import JourneySection from "../components/JourneySection";
import ContactSection from "../components/ContactSection";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage({
  onSectionChange,
  onCopyEmail,
  emailCopied,
}) {
  const rootRef = useRef(null);
  const location = useLocation();
  const { portfolio, refreshPortfolio } = usePortfolio();

  const tickerItems = useMemo(
    () => (portfolio.skills || []).map((skill) => skill.name.toUpperCase()),
    [portfolio.skills]
  );

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      const timer = setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [location.hash]);

  useEffect(() => {
    const sections = document.querySelectorAll("section[data-section]");
    if (!("IntersectionObserver" in window)) return undefined;

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            onSectionChange(entry.target.getAttribute("data-section"));
          }
        });
      },
      { threshold: 0.25 }
    );

    sections.forEach((section) => spy.observe(section));
    return () => spy.disconnect();
  }, [onSectionChange]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heroTl = gsap.timeline({ defaults: { ease: "power4.out" } });

        heroTl
          .from(".hero-line-inner", {
            yPercent: 115,
            duration: 0.85,
            stagger: 0.08,
          })
          .from(
            ".portrait-curtain",
            {
              clipPath: "inset(100% 0% 0% 0%)",
              duration: 0.95,
              ease: "power3.out",
            },
            0.12
          )
          .from(
            ".hero-reveal-fade",
            {
              y: 18,
              opacity: 0,
              duration: 0.65,
              stagger: 0.07,
              ease: "power3.out",
            },
            0.22
          );
      });

      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 900px)",
        () => {
          gsap.to(".parallax-portrait", {
            yPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: "#home",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });

          gsap.utils.toArray(".parallax-media").forEach((media) => {
            gsap.fromTo(
              media,
              { yPercent: 4 },
              {
                yPercent: -4,
                ease: "none",
                scrollTrigger: {
                  trigger: media,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              }
            );
          });
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Animate newly loaded/published .reveal-fade elements and refresh ScrollTrigger cleanly
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.utils.toArray(".reveal-fade").forEach((el) => {
        if (el.dataset.gsapReveal === "1") return;
        el.dataset.gsapReveal = "1";
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          return;
        }
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        });
      });
      ScrollTrigger.refresh();
    }, rootRef);

    return () => ctx.revert();
  }, [
    portfolio.skills.length,
    portfolio.projects.length,
    portfolio.education.length,
    portfolio.experience.length,
    portfolio.certifications.length,
  ]);

  return (
    <div ref={rootRef}>
      <Hero onCopyEmail={onCopyEmail} emailCopied={emailCopied} />

      <div className="stack-ticker" aria-label="Core technology stack">
        <div className="stack-ticker-track">
          {[0, 1].map((dup) => (
            <div
              className="stack-ticker-group"
              key={dup}
              aria-hidden={dup === 1}
            >
              {tickerItems.map((name, idx) => (
                <React.Fragment key={`${dup}-${idx}`}>
                  <span>{name}</span>
                  <span className="stack-ticker-sep" aria-hidden="true">
                    ■
                  </span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <JourneySection />
      <ContactSection onCopyEmail={onCopyEmail} emailCopied={emailCopied} />
    </div>
  );
}
