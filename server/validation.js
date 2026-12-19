const ALLOWED_SECTIONS = new Set([
  "skill",
  "project",
  "education",
  "experience",
  "certification",
  "social_link",
]);

export function isAllowedSection(section) {
  return ALLOWED_SECTIONS.has(section);
}

export function cleanString(val, maxLen = 2000) {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

export function cleanStringArray(arr, maxItems = 30, maxLen = 500) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => cleanString(String(item ?? ""), maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function validateSafeUrl(val, { allowMailto = false, allowRelative = false } = {}) {
  const str = cleanString(val, 500);
  if (!str) return "";
  if (allowRelative && (str.startsWith("/uploads/") || str.startsWith("/images/"))) {
    return str;
  }
  if (allowMailto && str.startsWith("mailto:")) {
    return str;
  }
  try {
    const parsed = new URL(str);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  throw new Error(`Invalid URL: "${str}". Only http://, https://${allowMailto ? ", mailto:" : ""}${allowRelative ? ", or /uploads/ paths" : ""} are allowed.`);
}

export function slugify(text) {
  return cleanString(text, 120)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateSingletonPayload(key, data) {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid payload object.");
  }

  if (key === "profile") {
    const name = cleanString(data.name, 100);
    if (!name) throw new Error("Profile name is required.");
    const email = cleanString(data.email, 160);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("A valid contact email is required.");
    }
    const headlineLines = cleanStringArray(data.headlineLines, 6, 60);
    if (headlineLines.length === 0) {
      throw new Error("At least one hero headline line is required.");
    }
    const portraitSrc = validateSafeUrl(data.portrait?.src || "/images/faiz-profile.png", {
      allowRelative: true,
    });
    return {
      name,
      shortName: cleanString(data.shortName, 40) || name.split(" ")[0] || name,
      handle: cleanString(data.handle, 60) || slugify(name),
      role: cleanString(data.role, 100) || "Full Stack Developer",
      headlineLines,
      positioning: cleanString(data.positioning, 800),
      availability: cleanString(data.availability, 120),
      location: cleanString(data.location, 140),
      email,
      phone: cleanString(data.phone, 40),
      websiteUrl: validateSafeUrl(data.websiteUrl || ""),
      githubUrl: validateSafeUrl(data.githubUrl || ""),
      githubHandle: cleanString(data.githubHandle, 80),
      linkedinUrl: validateSafeUrl(data.linkedinUrl || ""),
      linkedinHandle: cleanString(data.linkedinHandle, 80),
      portrait: {
        src: portraitSrc || "/images/faiz-profile.png",
        width: Number(data.portrait?.width) || 820,
        height: Number(data.portrait?.height) || 900,
        alt: cleanString(data.portrait?.alt, 180) || `Portrait of ${name}`,
      },
    };
  }

  if (key === "about") {
    const headline = cleanString(data.headline, 240);
    if (!headline) throw new Error("About headline is required.");
    const pillars = Array.isArray(data.pillars)
      ? data.pillars
          .map((p, idx) => ({
            index: cleanString(p?.index, 10) || String(idx + 1).padStart(2, "0"),
            label: cleanString(p?.label, 80),
            detail: cleanString(p?.detail, 400),
          }))
          .filter((p) => p.label || p.detail)
      : [];

    return {
      kicker: cleanString(data.kicker, 60) || "01 // ABOUT",
      headline,
      lead: cleanString(data.lead, 800),
      paragraphs: cleanStringArray(data.paragraphs, 8, 1200),
      pillars,
    };
  }

  if (key === "resume_config") {
    return {
      targetRole: cleanString(data.targetRole, 120),
      summaryOverride: cleanString(data.summaryOverride, 1200),
      showEmail: Boolean(data.showEmail),
      showPhone: Boolean(data.showPhone),
      showLocation: Boolean(data.showLocation),
      showGithub: Boolean(data.showGithub),
      showLinkedin: Boolean(data.showLinkedin),
      showWebsite: Boolean(data.showWebsite),
      showAvailability: Boolean(data.showAvailability),
      includeSummary: data.includeSummary !== false,
      includeSkills: data.includeSkills !== false,
      includeProjects: data.includeProjects !== false,
      includeExperience: data.includeExperience !== false,
      includeEducation: data.includeEducation !== false,
      includeCertifications: data.includeCertifications !== false,
    };
  }

  throw new Error(`Unknown singleton section: ${key}`);
}

export function validateItemPayload(section, data, existingId = null) {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid item payload.");
  }

  if (section === "skill") {
    const name = cleanString(data.name, 80);
    if (!name) throw new Error("Skill name is required.");
    const category = cleanString(data.category, 60) || "Frontend";
    return {
      id: existingId || cleanString(data.id, 80) || undefined,
      name,
      category,
      level: cleanString(data.level, 40) || "Core",
      icon: cleanString(data.icon, 50),
      application: cleanString(data.application, 360),
      includeInResume: data.includeInResume !== false,
    };
  }

  if (section === "project") {
    const name = cleanString(data.name, 140);
    if (!name) throw new Error("Project title is required.");
    const slug = slugify(data.slug || name);
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error("Project slug must contain lowercase letters, numbers, and hyphens.");
    }
    const summary = cleanString(data.summary, 600);
    if (!summary) throw new Error("Project description/summary is required.");

    const caseStudy = data.caseStudy && typeof data.caseStudy === "object"
      ? {
          overview: cleanString(data.caseStudy.overview, 1200) || summary,
          process: cleanString(data.caseStudy.process, 1200),
          architecture: cleanString(data.caseStudy.architecture, 1200),
          challenges: cleanStringArray(data.caseStudy.challenges, 10, 400),
          solutions: cleanStringArray(data.caseStudy.solutions, 10, 400),
          outcome: cleanString(data.caseStudy.outcome, 800),
        }
      : {
          overview: summary,
          process: "",
          architecture: "",
          challenges: [],
          solutions: [],
          outcome: "",
        };

    const allowedPreviewTypes = new Set(["travel", "study", "frontend", "custom"]);
    const rawPreviewType = cleanString(data.previewType, 30);

    return {
      id: existingId || cleanString(data.id, 80) || undefined,
      slug,
      number: cleanString(data.number, 10) || "01",
      name,
      category: cleanString(data.category, 80) || "WEB APPLICATION",
      status: cleanString(data.status, 60) || (data.isFeatured ? "Featured Build" : "Project"),
      isFeatured: Boolean(data.isFeatured),
      year: cleanString(data.year, 40) || String(new Date().getFullYear()),
      summary,
      purpose: cleanString(data.purpose, 500),
      problem: cleanString(data.problem, 600),
      contribution: cleanString(data.contribution, 600),
      stack: cleanStringArray(data.stack, 20, 50),
      features: cleanStringArray(data.features, 15, 300),
      caseStudy,
      previewType: allowedPreviewTypes.has(rawPreviewType) ? rawPreviewType : "custom",
      imageUrl: validateSafeUrl(data.imageUrl || "", { allowRelative: true }),
      liveUrl: validateSafeUrl(data.liveUrl || ""),
      githubUrl: validateSafeUrl(data.githubUrl || ""),
      includeInResume: data.includeInResume !== false,
    };
  }

  if (section === "education") {
    const title = cleanString(data.title, 160);
    const institution = cleanString(data.institution, 160);
    if (!title || !institution) {
      throw new Error("Education title and institution are required.");
    }
    return {
      id: existingId || cleanString(data.id, 80) || undefined,
      period: cleanString(data.period, 80),
      kind: cleanString(data.kind, 60) || "DEGREE",
      title,
      institution,
      subInstitution: cleanString(data.subInstitution, 160),
      location: cleanString(data.location, 140),
      summary: cleanString(data.summary, 600),
      highlights: cleanStringArray(data.highlights, 12, 300),
      includeInResume: data.includeInResume !== false,
    };
  }

  if (section === "experience") {
    const role = cleanString(data.role, 160);
    const company = cleanString(data.company, 160);
    if (!role || !company) {
      throw new Error("Experience role and company are required.");
    }
    return {
      id: existingId || cleanString(data.id, 80) || undefined,
      period: cleanString(data.period, 80),
      employmentType: cleanString(data.employmentType, 60) || "INTERNSHIP",
      role,
      company,
      location: cleanString(data.location, 140),
      summary: cleanString(data.summary, 600),
      highlights: cleanStringArray(data.highlights, 12, 300),
      includeInResume: data.includeInResume !== false,
    };
  }

  if (section === "certification") {
    const title = cleanString(data.title, 160);
    const issuer = cleanString(data.issuer, 160);
    if (!title || !issuer) {
      throw new Error("Certification title and issuer are required.");
    }
    return {
      id: existingId || cleanString(data.id, 80) || undefined,
      title,
      issuer,
      issueDate: cleanString(data.issueDate, 60),
      credentialId: cleanString(data.credentialId, 100),
      credentialUrl: validateSafeUrl(data.credentialUrl || ""),
      summary: cleanString(data.summary, 500),
      includeInResume: data.includeInResume !== false,
    };
  }

  if (section === "social_link") {
    const label = cleanString(data.label, 50);
    const value = cleanString(data.value, 180);
    const href = validateSafeUrl(data.href || "", { allowMailto: true });
    if (!label || !value || !href) {
      throw new Error("Link label, display value, and URL are required.");
    }
    return {
      id: existingId || cleanString(data.id, 80) || undefined,
      label: label.toUpperCase(),
      value,
      href,
      external: Boolean(data.external),
      description: cleanString(data.description, 240),
    };
  }

  throw new Error(`Unsupported section: ${section}`);
}

export function validateImageMagicBytes(buffer, mimetype) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    mimetype === "image/png" &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return ".png";
  }

  // JPEG: FF D8 FF
  if (
    (mimetype === "image/jpeg" || mimetype === "image/jpg") &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return ".jpg";
  }

  // WebP: RIFF....WEBP
  if (
    mimetype === "image/webp" &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return ".webp";
  }

  return null;
}
