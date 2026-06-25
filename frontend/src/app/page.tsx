import React from "react";
import { generateMockCertificates } from "../utils/mockGenerator";
import Dashboard from "../components/Dashboard";
import { fetchFromBackend } from "@/utils/apiClient";
import { Certificate } from "@/types/certificate";

export const dynamic = 'force-dynamic'

// Generate 55,000 deep profiles on the server-side architecture lifecycle
export const metadata = {
  title: "Certificates Core Infrastructure Directory",
  description:
    "High performance streaming platform panel to read and search active TLS matrix logs.",
};

export default async function Page() {
  const data = await fetchFromBackend<Certificate[]>("/certificates");
  return <Dashboard initialData={data} />;
}
