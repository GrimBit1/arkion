import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { generateMockCertificates } from "../../../utils/mockGenerator";
import SkeletonDetail from "../../../components/SkeletonDetail";
import { fetchFromBackend } from "@/utils/apiClient";
import { Certificate } from "@/types/certificate";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function CertificateDisplay({ id }: { id: string }) {
  const item = await fetchFromBackend<Certificate>("/certificates/" + id);

  if (!item) {
    notFound();
  }

  return (
    <article
      style={{
        background: "#fff",
        padding: "2rem",
        borderRadius: "8px",
        border: "1px solid #e1e4e8",
      }}
    >
      <header
        style={{
          borderBottom: "1px solid #e1e4e8",
          paddingBottom: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <span
          style={{
            fontSize: "0.875rem",
            color: "#586069",
            fontFamily: "monospace",
          }}
        >
          SECURE CERTIFICATE ELEMENT PROFILE • {item.id}
        </span>
        <h1
          style={{ fontSize: "2rem", marginTop: "0.25rem", color: "#24292e" }}
        >
          {item.subject}
        </h1>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "1.5rem",
        }}
      >
        <div>
          <h2 style={{ fontSize: "0.875rem", color: "#586069", margin: 0 }}>
            Root Security Issuer
          </h2>
          <p
            style={{
              fontSize: "1.125rem",
              fontWeight: 600,
              margin: "0.25rem 0",
            }}
          >
            {item.issuer}
          </p>
        </div>
        <div>
          <h2 style={{ fontSize: "0.875rem", color: "#586069", margin: 0 }}>
            Operational Status
          </h2>
          <p
            style={{
              fontSize: "1.125rem",
              fontWeight: 600,
              margin: "0.25rem 0",
            }}
          >
            {item.status}
          </p>
        </div>
        <div>
          <h2 style={{ fontSize: "0.875rem", color: "#586069", margin: 0 }}>
            Universal Expiration Timestamp
          </h2>
          <p
            style={{
              fontSize: "1.125rem",
              fontWeight: 600,
              margin: "0.25rem 0",
              fontFamily: "monospace",
            }}
          >
            {item.expiration}
          </p>
        </div>
      </div>

      <section
        style={{
          marginTop: "2rem",
          paddingTop: "1.5rem",
          borderTop: "1px solid #e1e4e8",
        }}
      >
        <h2 style={{ fontSize: "1.25rem", marginBottom: "1.5rem" }}>
          Subject Alternative Names (SAN Entries)
        </h2>
        <ul style={{ paddingLeft: "1.25rem", margin: 0 }}>
          {item.san_entries.map((san, idx) => (
            <li
              key={idx}
              style={{
                padding: "0.25rem 0",
                fontFamily: "monospace",
                color: "#0366d6",
              }}
            >
              {san}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

export default async function Page({ params }: PageProps) {
  const resolvedParams = await params;

  return (
    <div
      style={{
        padding: "2rem",
        maxWidth: "800px",
        margin: "0 auto",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <nav
        aria-label="Breadcrumb navigation layout"
        style={{ marginBottom: "1.5rem" }}
      >
        <Link
          href="/"
          style={{
            color: "#0366d6",
            textDecoration: "none",
            fontWeight: "500",
          }}
        >
          ← Back to Cluster Dashboard
        </Link>
      </nav>

      <Suspense fallback={<SkeletonDetail />}>
        <CertificateDisplay id={resolvedParams.id} />
      </Suspense>
    </div>
  );
}
