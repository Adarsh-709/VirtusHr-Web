import type { Metadata } from "next";
import HrServicesClient from "@/components/HrServicesClient";

export const metadata: Metadata = {
  title: "HR Services — VirtusHR | End-to-End HR Services for Growing Organizations",
  description:
    "Virtus HR Solutions delivers reliable, compliant, and scalable HR services including Recruitment, Hire from India, Payroll & Compliance, and RPO.",
};

export default function HrServicesPage() {
  return <HrServicesClient />;
}
