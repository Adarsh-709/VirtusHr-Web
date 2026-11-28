import type { Metadata } from "next";
import PolicyComplianceAdvisoryClient from "@/components/PolicyComplianceAdvisoryClient";

export const metadata: Metadata = {
  title:
    "Policy & Compliance Advisory — VirtusHR | HR Governance & Labour Law Compliance",
  description:
    "Virtus HR Solutions helps organizations build strong HR policies and compliance frameworks that reduce risk and support sustainable operations.",
};

export default function PolicyComplianceAdvisoryPage() {
  return <PolicyComplianceAdvisoryClient />;
}
