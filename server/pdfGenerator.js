import PDFDocument from "pdfkit";

const PAGE_MARGIN = 42;
const INK_DARK = "#111114";
const INK_BODY = "#2D2C29";
const INK_MUTED = "#59554E";
const ACCENT_INK = "#3E5C00";
const RULE_COLOR = "#D8D3C8";

export function generateResumePdfBuffer(resumeData) {
  return new Promise((resolve, reject) => {
    const profile = resumeData.profile || {};
    const cfg = resumeData.resumeConfig || {};

    const doc = new PDFDocument({
      size: "A4",
      margin: PAGE_MARGIN,
      bufferPages: true,
      info: {
        Title: `${profile.name || "Developer"} — Resume`,
        Author: profile.name || "Developer",
        Subject: "Curriculum Vitae",
      },
    });

    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const LEFT = PAGE_MARGIN;
    const WIDTH = doc.page.width - PAGE_MARGIN * 2;
    const BOTTOM = doc.page.height - PAGE_MARGIN;

    const ensureSpace = (neededPt) => {
      if (doc.y + neededPt > BOTTOM && doc.y > PAGE_MARGIN + 24) {
        doc.addPage();
      }
    };

    const drawSectionHeading = (title) => {
      ensureSpace(64);
      doc.moveDown(0.55);
      const headingY = doc.y;
      doc
        .font("Helvetica-Bold")
        .fontSize(9.5)
        .fillColor(ACCENT_INK)
        .text(title.toUpperCase(), LEFT, headingY, {
          width: WIDTH,
          characterSpacing: 0.8,
        });
      const ruleY = doc.y + 3;
      doc
        .moveTo(LEFT, ruleY)
        .lineTo(LEFT + WIDTH, ruleY)
        .lineWidth(0.75)
        .strokeColor(RULE_COLOR)
        .stroke();
      doc.y = ruleY + 8;
    };

    const drawTitleAndMetaRow = (leftText, rightText) => {
      const startY = doc.y;
      doc.font("Helvetica").fontSize(8.5);
      const rightW = rightText ? Math.min(180, doc.widthOfString(rightText) + 4) : 0;
      const leftW = rightW > 0 ? WIDTH - rightW - 12 : WIDTH;

      doc
        .font("Helvetica-Bold")
        .fontSize(10.5)
        .fillColor(INK_DARK)
        .text(leftText, LEFT, startY, { width: leftW, lineGap: 1.5 });

      const afterLeftY = doc.y;

      if (rightText) {
        doc
          .font("Helvetica")
          .fontSize(8.5)
          .fillColor(INK_MUTED)
          .text(rightText, LEFT + WIDTH - rightW, startY + 1, {
            width: rightW,
            align: "right",
            lineBreak: false,
          });
      }

      doc.y = Math.max(afterLeftY, startY + 14);
    };

    const drawBulletList = (items) => {
      if (!Array.isArray(items) || items.length === 0) return;
      for (const item of items) {
        if (!item) continue;
        doc.font("Helvetica").fontSize(9.3);
        const h = doc.heightOfString(item, { width: WIDTH - 14, lineGap: 2 });
        ensureSpace(h + 4);
        const bulletY = doc.y;
        doc
          .font("Helvetica-Bold")
          .fontSize(9.3)
          .fillColor(ACCENT_INK)
          .text("•", LEFT + 3, bulletY, { lineBreak: false });
        doc
          .font("Helvetica")
          .fontSize(9.3)
          .fillColor(INK_BODY)
          .text(item, LEFT + 14, bulletY, {
            width: WIDTH - 14,
            lineGap: 2,
          });
        doc.y += 2;
      }
    };

    // 1. HEADER
    doc
      .font("Helvetica-Bold")
      .fontSize(20)
      .fillColor(INK_DARK)
      .text(profile.name || "Developer", LEFT, PAGE_MARGIN, { width: WIDTH });

    const roleLineParts = [resumeData.targetRole || profile.role];
    if (cfg.showAvailability && profile.availability) {
      roleLineParts.push(profile.availability);
    }
    const roleLine = roleLineParts.filter(Boolean).join("  ·  ");
    if (roleLine) {
      doc
        .font("Helvetica-Bold")
        .fontSize(10.5)
        .fillColor(ACCENT_INK)
        .text(roleLine, LEFT, doc.y + 1, { width: WIDTH });
    }

    // Contact Items with real clickable hyperlinks
    const contactItems = [];
    if (cfg.showLocation !== false && profile.location) {
      contactItems.push({ label: profile.location, href: null });
    }
    if (cfg.showEmail !== false && profile.email) {
      contactItems.push({ label: profile.email, href: `mailto:${profile.email}` });
    }
    if (cfg.showPhone && profile.phone) {
      contactItems.push({ label: profile.phone, href: `tel:${profile.phone}` });
    }
    if (cfg.showGithub !== false && profile.githubUrl) {
      const ghLabel = profile.githubUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      contactItems.push({ label: ghLabel, href: profile.githubUrl });
    }
    if (cfg.showLinkedin !== false && profile.linkedinUrl) {
      const liLabel = profile.linkedinHandle
        ? `linkedin.com/in/${profile.linkedinHandle}`
        : profile.linkedinUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      contactItems.push({ label: liLabel, href: profile.linkedinUrl });
    }
    if (cfg.showWebsite && profile.websiteUrl) {
      const webLabel = profile.websiteUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      contactItems.push({ label: webLabel, href: profile.websiteUrl });
    }

    if (contactItems.length > 0) {
      doc.font("Helvetica").fontSize(8.8);
      let curX = LEFT;
      let curY = doc.y + 5;
      const sep = "   |   ";
      const sepW = doc.widthOfString(sep);

      contactItems.forEach((item, idx) => {
        const textW = doc.widthOfString(item.label);
        const neededW = textW + (idx > 0 ? sepW : 0);
        if (curX > LEFT && curX + neededW > LEFT + WIDTH) {
          curX = LEFT;
          curY += 13;
        } else if (idx > 0) {
          doc
            .fillColor(INK_MUTED)
            .text(sep, curX, curY, { lineBreak: false });
          curX += sepW;
        }

        if (item.href) {
          doc
            .fillColor(INK_DARK)
            .text(item.label, curX, curY, {
              link: item.href,
              underline: false,
              lineBreak: false,
            });
        } else {
          doc
            .fillColor(INK_MUTED)
            .text(item.label, curX, curY, { lineBreak: false });
        }
        curX += textW;
      });
      doc.y = curY + 15;
    }

    // Header divider
    const headerRuleY = doc.y + 2;
    doc
      .moveTo(LEFT, headerRuleY)
      .lineTo(LEFT + WIDTH, headerRuleY)
      .lineWidth(1.5)
      .strokeColor(INK_DARK)
      .stroke();
    doc
      .moveTo(LEFT, headerRuleY)
      .lineTo(LEFT + 72, headerRuleY)
      .lineWidth(2)
      .strokeColor(ACCENT_INK)
      .stroke();
    doc.y = headerRuleY + 8;

    // 2. PROFESSIONAL SUMMARY
    if (cfg.includeSummary !== false && resumeData.summary) {
      drawSectionHeading("Professional Summary");
      doc
        .font("Helvetica")
        .fontSize(9.6)
        .fillColor(INK_BODY)
        .text(resumeData.summary, LEFT, doc.y, {
          width: WIDTH,
          lineGap: 2.5,
        });
      doc.y += 4;
    }

    // 3. TECHNICAL SKILLS
    if (
      cfg.includeSkills !== false &&
      Array.isArray(resumeData.skillGroups) &&
      resumeData.skillGroups.length > 0
    ) {
      drawSectionHeading("Technical Skills");
      for (const group of resumeData.skillGroups) {
        const lineText = `${group.category}: ${group.items.join(", ")}`;
        doc.font("Helvetica").fontSize(9.5);
        const lineH = doc.heightOfString(lineText, { width: WIDTH, lineGap: 2 });
        ensureSpace(lineH + 4);
        const y = doc.y;
        doc
          .font("Helvetica-Bold")
          .fontSize(9.5)
          .fillColor(INK_DARK)
          .text(`${group.category}: `, LEFT, y, {
            continued: true,
            width: WIDTH,
            lineGap: 2,
          })
          .font("Helvetica")
          .fillColor(INK_BODY)
          .text(group.items.join(", "));
        doc.y += 3;
      }
    }

    // 4. EXPERIENCE & INTERNSHIPS
    if (
      cfg.includeExperience !== false &&
      Array.isArray(resumeData.experience) &&
      resumeData.experience.length > 0
    ) {
      drawSectionHeading("Experience");
      for (const exp of resumeData.experience) {
        const metaSub = [exp.employmentType, exp.location].filter(Boolean).join(" · ");
        doc.font("Helvetica").fontSize(9.3);
        const estH =
          36 +
          (exp.summary ? doc.heightOfString(exp.summary, { width: WIDTH, lineGap: 2 }) : 0);
        ensureSpace(estH);

        drawTitleAndMetaRow(`${exp.role} — ${exp.company}`, exp.period || "");
        if (metaSub) {
          doc
            .font("Helvetica")
            .fontSize(8.8)
            .fillColor(INK_MUTED)
            .text(metaSub, LEFT, doc.y, { width: WIDTH });
          doc.y += 3;
        }
        if (exp.summary) {
          doc
            .font("Helvetica")
            .fontSize(9.3)
            .fillColor(INK_BODY)
            .text(exp.summary, LEFT, doc.y, { width: WIDTH, lineGap: 2 });
          doc.y += 3;
        }
        drawBulletList(exp.highlights);
        doc.y += 6;
      }
    }

    // 5. SELECTED PROJECTS
    if (
      cfg.includeProjects !== false &&
      Array.isArray(resumeData.projects) &&
      resumeData.projects.length > 0
    ) {
      drawSectionHeading("Selected Projects");
      for (const proj of resumeData.projects) {
        const stackText = Array.isArray(proj.stack) ? proj.stack.join(" · ") : "";
        doc.font("Helvetica").fontSize(9.3);
        const summaryH = proj.summary
          ? doc.heightOfString(proj.summary, { width: WIDTH, lineGap: 2 })
          : 0;
        const contribH = proj.contribution
          ? doc.heightOfString(`Contribution: ${proj.contribution}`, {
              width: WIDTH,
              lineGap: 2,
            })
          : 0;
        ensureSpace(32 + summaryH + contribH);

        const titleLabel = proj.category ? `${proj.name} (${proj.category})` : proj.name;
        drawTitleAndMetaRow(titleLabel, stackText);

        if (proj.summary) {
          doc
            .font("Helvetica")
            .fontSize(9.3)
            .fillColor(INK_BODY)
            .text(proj.summary, LEFT, doc.y, { width: WIDTH, lineGap: 2 });
          doc.y += 3;
        }

        if (proj.contribution) {
          doc
            .font("Helvetica-Bold")
            .fontSize(9.2)
            .fillColor(INK_DARK)
            .text("Contribution: ", LEFT, doc.y, {
              continued: true,
              width: WIDTH,
              lineGap: 2,
            })
            .font("Helvetica")
            .fillColor(INK_BODY)
            .text(proj.contribution);
          doc.y += 3;
        }

        const projectLinks = [];
        if (proj.githubUrl) projectLinks.push({ label: "GitHub Repository", href: proj.githubUrl });
        if (proj.liveUrl) projectLinks.push({ label: "Live Demo", href: proj.liveUrl });

        if (projectLinks.length > 0) {
          let linkX = LEFT;
          const linkY = doc.y + 1;
          doc.font("Helvetica").fontSize(8.5);
          projectLinks.forEach((lnk, idx) => {
            if (idx > 0) {
              const pipe = "  ·  ";
              doc.fillColor(INK_MUTED).text(pipe, linkX, linkY, { lineBreak: false });
              linkX += doc.widthOfString(pipe);
            }
            const display = `${lnk.label}: ${lnk.href.replace(/^https?:\/\//, "")}`;
            doc
              .fillColor(ACCENT_INK)
              .text(display, linkX, linkY, {
                link: lnk.href,
                underline: false,
                lineBreak: false,
              });
            linkX += doc.widthOfString(display);
          });
          doc.y = linkY + 13;
        }

        doc.y += 6;
      }
    }

    // 6. EDUCATION & TRAINING
    if (
      cfg.includeEducation !== false &&
      Array.isArray(resumeData.education) &&
      resumeData.education.length > 0
    ) {
      drawSectionHeading("Education & Technical Training");
      for (const edu of resumeData.education) {
        const subLine = [edu.subInstitution, edu.location].filter(Boolean).join(" · ");
        ensureSpace(48);
        drawTitleAndMetaRow(`${edu.title} — ${edu.institution}`, edu.period || "");
        if (subLine) {
          doc
            .font("Helvetica")
            .fontSize(8.8)
            .fillColor(INK_MUTED)
            .text(subLine, LEFT, doc.y, { width: WIDTH });
          doc.y += 3;
        }
        drawBulletList(edu.highlights);
        doc.y += 6;
      }
    }

    // 7. CERTIFICATIONS
    if (
      cfg.includeCertifications !== false &&
      Array.isArray(resumeData.certifications) &&
      resumeData.certifications.length > 0
    ) {
      drawSectionHeading("Certifications");
      for (const cert of resumeData.certifications) {
        ensureSpace(40);
        drawTitleAndMetaRow(`${cert.title} — ${cert.issuer}`, cert.issueDate || "");
        if (cert.credentialId || cert.credentialUrl) {
          const idPart = cert.credentialId ? `Credential ID: ${cert.credentialId}` : "";
          const y = doc.y;
          if (idPart) {
            doc
              .font("Helvetica")
              .fontSize(8.6)
              .fillColor(INK_MUTED)
              .text(idPart, LEFT, y, {
                continued: Boolean(cert.credentialUrl),
                width: WIDTH,
              });
            if (cert.credentialUrl) {
              doc
                .fillColor(ACCENT_INK)
                .text("  ·  Verify Credential", {
                  link: cert.credentialUrl,
                  underline: false,
                });
            }
          } else if (cert.credentialUrl) {
            doc
              .font("Helvetica")
              .fontSize(8.6)
              .fillColor(ACCENT_INK)
              .text("Verify Credential", LEFT, y, {
                link: cert.credentialUrl,
                underline: false,
              });
          }
          doc.y += 3;
        }
        if (cert.summary) {
          doc
            .font("Helvetica")
            .fontSize(9.2)
            .fillColor(INK_BODY)
            .text(cert.summary, LEFT, doc.y, { width: WIDTH, lineGap: 2 });
          doc.y += 3;
        }
        doc.y += 5;
      }
    }

    doc.end();
  });
}
