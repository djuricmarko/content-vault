"use client";

import "./globals.css";

// Replaces the root layout when it fails, so it must render its own <html>.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          display: "grid",
          placeItems: "center",
          minHeight: "100dvh",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div style={{ display: "grid", gap: "0.75rem", maxWidth: "24rem" }}>
          <h1 style={{ fontSize: "1.25rem", fontWeight: 600 }}>Content Vault ran into a problem</h1>
          <p style={{ color: "var(--text-secondary)" }}>Please try again. If it keeps happening, reload the page.</p>
          <button
            type="button"
            onClick={reset}
            style={{
              justifySelf: "center",
              height: "2.25rem",
              padding: "0 1rem",
              border: "none",
              borderRadius: "var(--radius-md)",
              background: "var(--accent)",
              color: "var(--accent-fg)",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
