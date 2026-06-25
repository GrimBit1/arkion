"use client";

import React, { useRef } from "react";
import { FixedSizeList as List } from "react-window";
import useRouter from "next/navigation";
import { Certificate, SortField, SortOrder } from "../types/certificate";
import TableRow from "./TableRow";

interface CertificateTableProps {
  data: Certificate[];
  sortField: SortField;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
}

export default function CertificateTable({
  data,
  sortField,
  sortOrder,
  onSort,
}: CertificateTableProps) {
  const listRef = useRef<List>(null);
  const router =
    typeof window !== "undefined"
      ? require("next/navigation").useRouter()
      : null;

  const renderHeaderButton = (field: SortField, label: string) => {
    const isCurrent = sortField === field;
    return (
      <button
        type="button"
        onClick={() => onSort(field)}
        aria-sort={
          isCurrent
            ? sortOrder === "asc"
              ? "ascending"
              : "descending"
            : undefined
        }
        style={{
          background: "none",
          border: "none",
          font: "inherit",
          fontWeight: "700",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "0.25rem",
          textAlign: "left",
          width: "100%",
          padding: "0.75rem 0.5rem",
        }}
      >
        {label} {isCurrent ? (sortOrder === "asc" ? "▲" : "▼") : "♢"}
      </button>
    );
  };

  // Outer Element to bind standard semantic HTML `table` constructs inside virtual windows
  const InnerTableElement = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
  >(({ children, ...rest }, ref) => (
    <div ref={ref} {...rest}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          tableLayout: "fixed",
        }}
        aria-describedby="dashboard-title"
      >
        <caption
          style={{
            position: "absolute",
            width: "1px",
            height: "1px",
            padding: 0,
            margin: "-1px",
            overflow: "hidden",
            clip: "rect(0,0,0,0)",
            border: 0,
          }}
        >
          List of certificates with processing options for filtering and nested
          sorting layout.
        </caption>
        <thead
          style={{
            position: "sticky",
            top: 0,
            background: "#f6f8fa",
            zIndex: 2,
            borderBottom: "2px solid #d1d5db",
          }}
        >
          <tr>
            <th scope="col" style={{ width: "12%" }}>
              <span
                style={{
                  padding: "0.75rem 0.5rem",
                  display: "block",
                  fontWeight: 700,
                }}
              >
                ID
              </span>
            </th>
            <th scope="col" style={{ width: "35%" }}>
              {renderHeaderButton("subject", "Subject Name")}
            </th>
            <th scope="col" style={{ width: "25%" }}>
              {renderHeaderButton("issuer", "Issuer (Type)")}
            </th>
            {/* <th scope="col" style={{ width: "13%" }}>
              {renderHeaderButton("status", "Status")}
            </th> */}
            <th scope="col" style={{ width: "15%" }}>
              {renderHeaderButton("expiration", "Expiration")}
            </th>
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  ));
  InnerTableElement.displayName = "InnerTableElement";

  const RowWrapper = ({
    index,
    style,
  }: {
    index: number;
    style: React.CSSProperties;
  }) => {
    const item = data[index];
    if (!item) return null;

    return (
      <TableRow
        item={item}
        style={{
          ...style,
          // Shift row elements down below the height of the sticky table head context safely
          top: `${parseFloat(style.top as string) + 40}px`,
        }}
        onRowClick={(id) => router?.push(`/certificates/${id}`)}
      />
    );
  };

  return (
    <List
      ref={listRef}
      height={600}
      itemCount={data.length}
      itemSize={48}
      width="100%"
      innerElementType={InnerTableElement}
      style={{ overflowY: "scroll" }}
    >
      {RowWrapper}
    </List>
  );
}
