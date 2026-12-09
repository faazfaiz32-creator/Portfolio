import React from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="section-band">
      <div className="container">
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-xs)",
            color: "var(--accent)",
          }}
        >
          404 // ROUTE NOT FOUND
        </span>
        <h1 className="hero-headline" style={{ marginTop: "1rem" }}>
          Page not found.
        </h1>
        <p className="hero-positioning">
          The page you requested does not exist or has moved. Return to the main
          portfolio view.
        </p>
        <Link to="/" className="btn btn--primary">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Return Home</span>
        </Link>
      </div>
    </section>
  );
}
