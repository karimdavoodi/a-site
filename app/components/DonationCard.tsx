"use client";

import { useState, useEffect, type CSSProperties } from "react";
import infoData from "@public/data/info.json";

const styles: Record<string, CSSProperties> = {
  container: {
    width: "100%",
    padding: "var(--space-md) var(--content-padding) var(--space-xl)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  card: {
    width: "100%",
    maxWidth: "720px",
    backgroundColor: "var(--color-surface)",
    borderRadius: "var(--radius-lg)",
    overflow: "hidden",
    boxShadow: "var(--shadow-card)",
    display: "flex",
    flexDirection: "column",
  },
  why: {
    padding: "var(--space-lg)",
    color: "var(--color-text-secondary)",
    fontSize: "0.95rem",
    lineHeight: 1.6,
  },
  whyTitle: {
    margin: "0 0 var(--space-sm)",
    color: "var(--color-text)",
    fontSize: "var(--font-size-lg)",
  },
  whyText: {
    margin: 0,
  },
  quote: {
    margin: "var(--space-md) 0 0",
    paddingLeft: "var(--space-md)",
    borderLeft: "3px solid var(--color-accent)",
    fontStyle: "italic",
    color: "var(--color-text)",
  },
  quoteSource: {
    display: "block",
    marginTop: "var(--space-xs)",
    fontStyle: "normal",
    fontSize: "0.8rem",
    color: "var(--color-text-muted)",
  },
  info: {
    padding: "var(--space-md) var(--space-lg)",
    fontSize: "0.85rem",
    color: "var(--color-text-secondary)",
    borderTop: "1px solid var(--color-border)",
  },
  donateButton: {
    margin: "var(--space-lg)",
    padding: "0.75rem 1.5rem",
    backgroundColor: "var(--color-donate-bg)",
    color: "#0d3b2e",
    border: "none",
    borderRadius: "var(--radius-full)",
    fontSize: "1rem",
    fontWeight: 700,
    cursor: "pointer",
  },
};

const MOBILE_IFRAME_HEIGHT = 1100;
const DESKTOP_IFRAME_HEIGHT = 1000;

export const DonationCard = () => {
  const [isDesktop, setIsDesktop] = useState(false);
  const [showIframe, setShowIframe] = useState(false);
  const { whyTitle, whyText, quote, quoteSource, fundsNote } =
    infoData.donation;

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <section id="donation" style={styles.container}>
      <h2 className="sectionTitle" style={{ margin: "0 0 var(--space-xl)" }}>
        Support Us
      </h2>
      <div style={styles.card}>
        <div style={styles.why}>
          <h3 style={styles.whyTitle}>{whyTitle}</h3>
          <p style={styles.whyText}>{whyText}</p>
          {quote && (
            <blockquote style={styles.quote}>
              {quote}
              {quoteSource && (
                <cite style={styles.quoteSource}>&mdash; {quoteSource}</cite>
              )}
            </blockquote>
          )}
        </div>
        {isDesktop || showIframe ? (
          <iframe
            title="Donation form"
            src="https://donorchoice.ca/embedded/alsalaam/6031"
            style={{
              width: "100%",
              height: isDesktop
                ? DESKTOP_IFRAME_HEIGHT
                : MOBILE_IFRAME_HEIGHT,
              border: "none",
            }}
          />
        ) : (
          <button
            style={styles.donateButton}
            onClick={() => setShowIframe(true)}
          >
            Donate online
          </button>
        )}
        <div style={styles.info}>
          <strong>Other ways to donate:</strong>
          <ul style={{ margin: "0.5rem 0 0", paddingLeft: "1.25rem" }}>
            <li>E-Transfer: {infoData.contact.email}</li>
            <li>
              Direct deposit: Transit 00762, Institution 004, Account 5246015
            </li>
          </ul>
          {fundsNote && (
            <p style={{ margin: "0.5rem 0 0" }}>{fundsNote}</p>
          )}
        </div>
      </div>
    </section>
  );
};
