"use client";

import React, { useState, useCallback } from "react";
import { Certificate, SortField, SortOrder } from "../types/certificate";
import { useVirtualizedData } from "../hooks/useVirtualizedData";
import CertificateTable from "./CertificateTable";
import Link from "next/link";

interface DashboardProps {
  initialData: Certificate[];
}

export default function Dashboard({ initialData }: DashboardProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortField, setSortField] = useState<SortField>("subject");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const filteredAndSortedData = useVirtualizedData({
    data: initialData,
    searchTerm,
    statusFilter,
    sortField,
    sortOrder,
  });

  const handleSort = useCallback(
    (field: SortField) => {
      setSortOrder((prevOrder) => {
        if (sortField === field) {
          return prevOrder === "asc" ? "desc" : "asc";
        }
        return "asc";
      });
      setSortField(field);
    },
    [sortField],
  );

  return (
    <main
      style={{
        padding: "2rem",
        maxWidth: "1200px",
        margin: "0 auto",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h1
        id="dashboard-title"
        style={{ fontSize: "1.75rem", marginBottom: "1.5rem" }}
      >
        Certificates Inventory Management
      </h1>

      {/* Accessible Control Elements */}
      <section
        aria-label="Table Filters and Search controls"
        style={{
          display: "flex",
          gap: "1rem",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
          justifyContent:"space-between",
          alignItems:"flex-end"
        }}
      >
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label
            htmlFor="search-input"
            style={{ fontSize: "0.875rem", fontWeight: "600" }}
          >
            Search Matrix
          </label>
          <input
            id="search-input"
            type="text"
            placeholder="Search by subject, id, issuer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: "0.5rem",
              width: "280px",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          />
        </div>

        {/* <div
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}
        >
          <label
            htmlFor="status-select"
            style={{ fontSize: "0.875rem", fontWeight: "600" }}
          >
            Filter Status
          </label>
          <select
            id="status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "0.5rem",
              width: "160px",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
            <option value="Revoked">Revoked</option>
          </select>
        </div> */}

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            fontSize: "0.875rem",
            color: "#666",
          }}
          aria-live="polite"
        >
          Showing {filteredAndSortedData.length.toLocaleString()} of{" "}
          {initialData.length.toLocaleString()} matching profiles.
        </div>

        <Link
          href="/certificates/new"
          style={{
            display: "inline-block",
            padding: "0.5rem 1rem",
            background: "#0366d6",
            color: "#fff",
            textDecoration: "none",
            borderRadius: "6px",
            fontWeight: 600,
            height:"fit-content"
          }}
        >
          + Create New Certificate
        </Link>
      </section>

      {/* Primary Virtualized Surface Context */}
      <div
        style={{
          border: "1px solid #e1e4e8",
          borderRadius: "6px",
          overflow: "hidden",
        }}
      >
        <CertificateTable
          data={filteredAndSortedData}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
        />
      </div>
    </main>
  );
}
