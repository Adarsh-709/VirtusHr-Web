import type { Metadata } from "next";
import PayrollComplianceClient from "@/components/PayrollComplianceClient";

export const metadata: Metadata = {
  title:
    "Payroll & Statutory Compliance Services — VirtusHR | PF, ESI, PT, TDS",
  description:
    "Virtus HR Solutions manages payroll and statutory compliance with accuracy, transparency, and adherence to applicable labour laws.",
};

export default function PayrollCompliancePage() {
  return <PayrollComplianceClient />;
}
