import React from "react";

export default function ProjectPreview({
  type,
  projectName,
  imageUrl,
  category,
  stack = [],
  summary,
}) {
  const hasUploadedImage = Boolean(imageUrl);

  return (
    <div
      className="preview-stage"
      aria-label={`${projectName} interface architecture preview`}
    >
      <div className="preview-chrome">
        <div className="preview-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span>
          {hasUploadedImage && `${category || "PROJECT"} // LIVE PREVIEW`}
          {!hasUploadedImage && type === "travel" && "DJANGO MVT // ITINERARY VIEW"}
          {!hasUploadedImage && type === "study" && "REACT STATE // WEEKLY CADENCE"}
          {!hasUploadedImage && type === "frontend" && "RESPONSIVE UI // COMPONENT LAB"}
          {!hasUploadedImage &&
            type !== "travel" &&
            type !== "study" &&
            type !== "frontend" &&
            `${category || "BUILD"} // ARCHITECTURE`}
        </span>
      </div>

      {hasUploadedImage && (
        <div className="preview-canvas preview-image-wrap">
          <img
            src={imageUrl}
            alt={`${projectName} preview`}
            className="preview-uploaded-img"
            loading="lazy"
          />
        </div>
      )}

      {!hasUploadedImage && type === "travel" && (
        <div className="preview-canvas preview-travel">
          <div className="travel-itinerary">
            <div className="travel-stop">
              <strong>01. Kochi Transit</strong>
              <span>DAY 01</span>
            </div>
            <div className="travel-stop">
              <strong>02. Munnar Ridge</strong>
              <span>DAY 02</span>
            </div>
            <div className="travel-stop">
              <strong>03. Return Log</strong>
              <span>DAY 03</span>
            </div>
          </div>
          <div className="travel-summary-box">
            <small>TRIP // STRUCTURE</small>
            <strong>Organize dates, stops &amp; notes in one place.</strong>
            <small>SQLite + Django ORM</small>
          </div>
        </div>
      )}

      {!hasUploadedImage && type === "study" && (
        <div className="preview-canvas preview-study">
          <div className="study-metrics-row">
            <div className="study-metric-box study-metric-box--accent">
              <small>CONSISTENCY</small>
              <strong>76%</strong>
            </div>
            <div className="study-metric-box">
              <small>FOCUS BLOCK</small>
              <strong>Week 04</strong>
            </div>
            <div className="study-metric-box">
              <small>GOALS</small>
              <strong>React + SQL</strong>
            </div>
          </div>
          <div className="study-bars-grid" aria-hidden="true">
            {[
              { day: "M", height: "48%", high: false },
              { day: "T", height: "75%", high: false },
              { day: "W", height: "60%", high: false },
              { day: "T", height: "92%", high: true },
              { day: "F", height: "68%", high: false },
              { day: "S", height: "100%", high: true },
              { day: "S", height: "80%", high: false },
            ].map((bar, idx) => (
              <div className="study-bar-col" key={idx}>
                <div
                  className={`study-bar-fill ${bar.high ? "is-high" : ""}`}
                  style={{ height: bar.height }}
                />
                <span>{bar.day}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!hasUploadedImage && type === "frontend" && (
        <div className="preview-canvas preview-frontend">
          <div className="fe-tokens-panel">
            <span>DESIGN TOKENS</span>
            <div className="fe-swatch-row">
              <span className="fe-swatch" style={{ background: "#0B0B0D" }} />
              <span className="fe-swatch" style={{ background: "#F2EFE9" }} />
              <span className="fe-swatch" style={{ background: "#C8FF29" }} />
            </div>
            <span>GRID: 12-COL / CLAMP()</span>
          </div>
          <div className="fe-component-panel">
            <small style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>
              COMPONENT STUDY
            </small>
            <strong>Composable layouts across desktop &amp; mobile.</strong>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--text-muted)" }}>
              HTML5 · CSS3 · Bootstrap · React
            </span>
          </div>
        </div>
      )}

      {!hasUploadedImage &&
        type !== "travel" &&
        type !== "study" &&
        type !== "frontend" && (
          <div className="preview-canvas preview-frontend">
            <div className="fe-tokens-panel">
              <span>STACK BLUEPRINT</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                {(stack.length ? stack.slice(0, 6) : ["Full Stack"]).map((t) => (
                  <span
                    key={t}
                    style={{
                      padding: "0.2rem 0.45rem",
                      border: "1px solid var(--border-dark-strong)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
              <span>PRODUCTION READY</span>
            </div>
            <div className="fe-component-panel">
              <small style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>
                {category || "APPLICATION"}
              </small>
              <strong>{projectName}</strong>
              <span
                style={{
                  fontSize: "0.8125rem",
                  color: "var(--text-muted)",
                  display: "-webkit-box",
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {summary || "Structured engineering build."}
              </span>
            </div>
          </div>
        )}
    </div>
  );
}
