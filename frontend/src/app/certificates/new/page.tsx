"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createCertificateAction } from "../../action";

export default function CreateCertificatePage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Form State
  const [subject, setSubject] = useState("");
  const [issuer, setIssuer] = useState("DigiCert Global CA");
  const [expiration, setExpiration] = useState("");
  const [sanEntries, setSanEntries] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      // Format the data exactly as the Rust backend expects
      const payload = {
        subject,
        issuer,
        expiration: new Date(expiration).toISOString(),
        san_entries: sanEntries
          .split(",")
          .map((san) => san.trim())
          .filter(Boolean),
      };

      await createCertificateAction(payload);

      // Redirect back to dashboard upon success
      router.push("/certificates");
    } catch (error: any) {
      setErrorMsg(
        error.message || "Failed to communicate with the secure backend.",
      );
      setIsSubmitting(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "0.75rem",
    borderRadius: "6px",
    border: "1px solid #d1d5db",
    marginTop: "0.5rem",
    fontFamily: "inherit",
  };

  return (
    <main
      style={{
        padding: "2rem",
        maxWidth: "600px",
        margin: "0 auto",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <nav
        aria-label="Breadcrumb navigation"
        style={{ marginBottom: "1.5rem" }}
      >
        <Link
          href="/inventory"
          style={{
            color: "#0366d6",
            textDecoration: "none",
            fontWeight: "500",
          }}
        >
          ← Back to Inventory
        </Link>
      </nav>

      <div
        style={{
          background: "#fff",
          padding: "2rem",
          borderRadius: "8px",
          border: "1px solid #e1e4e8",
        }}
      >
        <h1
          style={{ fontSize: "1.5rem", marginTop: 0, marginBottom: "1.5rem" }}
        >
          Provision New Certificate
        </h1>

        {errorMsg && (
          <div
            role="alert"
            style={{
              padding: "1rem",
              background: "#ffeef0",
              color: "#b71c1c",
              borderRadius: "6px",
              marginBottom: "1.5rem",
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} aria-label="Create Certificate Form">
          <div style={{ marginBottom: "1.5rem" }}>
            <label
              htmlFor="subject"
              style={{ fontWeight: 600, fontSize: "0.875rem" }}
            >
              Subject Name (CN) *
            </label>
            <input
              id="subject"
              type="text"
              required
              placeholder="e.g., api.arkion.io"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              htmlFor="issuer"
              style={{ fontWeight: 600, fontSize: "0.875rem" }}
            >
              Certificate Authority (Issuer) *
            </label>
            <select
              id="issuer"
              required
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              style={inputStyle}
            >
              <option value="DigiCert Global CA">DigiCert Global CA</option>
              <option value="Let's Encrypt Authority X3">
                Let&apos;s Encrypt Authority X3
              </option>
              <option value="Sectigo Extended Validation">
                Sectigo Extended Validation
              </option>
              <option value="GlobalSign Atlas CA">GlobalSign Atlas CA</option>
              <option value="ArkionLocalCA">Arkion Local Root CA</option>
            </select>
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              htmlFor="expiration"
              style={{ fontWeight: 600, fontSize: "0.875rem" }}
            >
              Expiration Date *
            </label>
            <input
              id="expiration"
              type="datetime-local"
              required
              value={expiration}
              onChange={(e) => setExpiration(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "2rem" }}>
            <label
              htmlFor="san_entries"
              style={{ fontWeight: 600, fontSize: "0.875rem" }}
            >
              Subject Alternative Names (Comma Separated)
            </label>
            <textarea
              id="san_entries"
              rows={3}
              placeholder="internal.arkion.io, auth.arkion.dev"
              value={sanEntries}
              onChange={(e) => setSanEntries(e.target.value)}
              style={{ ...inputStyle, resize: "vertical" }}
              aria-describedby="san-help"
            />
            <p
              id="san-help"
              style={{
                fontSize: "0.75rem",
                color: "#586069",
                marginTop: "0.5rem",
              }}
            >
              List additional hostnames protected by this certificate, separated
              by commas.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              width: "100%",
              padding: "0.75rem",
              background: isSubmitting ? "#94a3b8" : "#24292e",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              fontSize: "1rem",
              fontWeight: 600,
              cursor: isSubmitting ? "not-allowed" : "pointer",
              transition: "background 0.2s",
            }}
          >
            {isSubmitting
              ? "Provisioning over mTLS..."
              : "Provision Certificate"}
          </button>
        </form>
      </div>
    </main>
  );
}
