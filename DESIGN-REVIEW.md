# UI/UX & Creative Direction Report (`DESIGN-REVIEW.md`)

**Prepared by:** Team B — Senior UI/UX & Creative Direction  
**Creative Direction:** Neo-Modern × Cinematic Experience  
**Evaluated Source:** `faiz-portfolio-noir/`

---

## 1. Original Design Assessment

The original `faiz-portfolio-noir/` repository contained two conflicting visual directions:

1. **Active Runtime (`src/main.jsx` + `src/styles.css`):** A dark electric-violet theme (`#090812`, `#a477ff`, `#6c8aff`) featuring radial blur glows, floating circular orbits, gradient text spans, sparkle icons, and small 3-column cards.
2. **Disconnected Rewrite (`src/App.jsx` + `public/favicon.svg` + `public/og-image.png`):** An unfinished black-and-acid-lime (`#060606` + `#C8FF29`) terminal/IDE motif (`README.md`, `stack.json`, `journey.log`, `/whoami` console tabs) with zero CSS implementation in `styles.css`.

---

## 2. Visual & Usability Problems Identified

- **Generic AI Dark-Gradient Aesthetic:** Glowing violet halos, gradient headings, and circular orbit borders made the active site look indistinguishable from generic developer templates.
- **Legibility Failures:** `styles.css` applied `-0.075em` tracking on headings (causing character collision) and set metadata/description copy down to **`7px–11px`**, failing comfortable reading standards.
- **Repetitive Uniform Grids:** Skills (`3x3` boxes) and Projects (`3` equal-height cards) lacked pacing, editorial contrast, and focal hierarchy.
- **Portrait Background Clash:** `faiz-profile.webp` has a bright purple ring and icon graphics baked into the studio background, clashing with non-violet palettes.
- **Minimal Motion Design:** Motion relied on basic `IntersectionObserver` opacity fades and floating CSS keyframes without narrative timing or scroll choreography.
- **Missing Multi-Route Structure:** No dedicated case study routes or print-ready resume view existed.

---

## 3. New Creative Direction: Neo-Modern × Cinematic

To achieve an editorial, cinema-paced portfolio without sacrificing recruiter speed:

- **Editorial Contrast Rhythm:** Alternating deep **Obsidian Charcoal (`#0B0B0D` / `#131317`)** bands with **Warm Ivory (`#F2EFE9`)** chapters for About and Contact gives the site architectural pacing rather than a single flat dark page.
- **Surgical Accent Control:** Retained and refined the **Electric Lime (`#C8FF29`)** signature hinted in `favicon.svg` and `og-image.png`, restricting it to active status markers, primary CTAs, and registration accents.
- **Portrait Unification:** Styled `faiz-profile.webp` with monochrome editorial grading (`grayscale(100%) contrast(1.14)`) and a radial edge mask inside a corner-ticked frame, turning the original purple background into deep obsidian seamlessly.
- **Large Asymmetric Project Showcases:** Replaced the 3-card grid with alternating 12-column editorial bands and refined architectural UI previews (`ProjectPreview.jsx`), paired with dedicated `/work/:slug` Case Study pages.

---

## 4. Typography & Colour Decisions

### Typography System
- **Display (`--font-display`):** `Space Grotesk` (`500`, `600`, `700`) — tight geometric headings (`-0.03em` to `-0.035em` tracking, `clamp(2.65rem, 6.2vw, 5.5rem)` hero display).
- **Body (`--font-body`):** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) — clean editorial readability at `16px–20px` (`1.65` line-height).
- **Metadata (`--font-mono`):** `DM Mono` (`400`, `500`) — minimum `12px` (`0.75rem`) for indices, categories, and tags.

### Colour Palette
- Primary Canvas: `#0B0B0D` (Obsidian)
- Elevated Surface: `#131317` (Charcoal)
- Contrast Editorial Band: `#F2EFE9` (Warm Ivory) with `#111114` ink
- Muted Stone Text: `#9A958D` / `#C5C0B7`
- Accent: `#C8FF29` (Electric Lime)
- Borders: `1px` architectural hairlines (`rgba(242, 239, 233, 0.12)`)

---

## 5. Animation & Interaction Strategy

Implemented with **GSAP + ScrollTrigger** (`gsap`), scoped cleanly via `gsap.context()` and `gsap.matchMedia()`:

1. **Opening Sequence:** Non-blocking `~0.95s` masked line-by-line typography reveal (`yPercent: 115 → 0`) paired with a `clip-path` vertical curtain reveal on the portrait.
2. **Scroll Choreography:**
   - Hardware-friendly `scaleX` scroll progress hairline at the top of the viewport.
   - Scroll-triggered `.reveal-fade` section entrances (`start: "top 88%"`, `once: true`).
   - Desktop-only (`min-width: 900px`) subtle scrubbed parallax on the portrait and project stages.
   - Sticky left editorial heading in the About chapter.
3. **Accessibility & Performance:** All animations are gated behind `(prefers-reduced-motion: no-preference)`, touch devices bypass desktop scrub parallax, and zero scroll hijacking is used.

---

## 6. Final Design Assessment

The reconstructed design replaces generic violet glows and cramped `9px` text with a cohesive Neo-Modern identity: high-contrast editorial typography, warm ivory and obsidian pacing, intentional GSAP motion, responsive breakpoints down to `320px`, and complete multi-route architecture (`/`, `/work/:slug`, `/resume`).
