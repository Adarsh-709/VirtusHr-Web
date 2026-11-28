import type { Metadata } from "next";
import HrTechnologyAutomationAdvisoryClient from "@/components/HrTechnologyAutomationAdvisoryClient";

export const metadata: Metadata = {
  title:
    "HR Technology & Automation Advisory — VirtusHR | HRMS Selection & Digital HR",
  description:
    "Virtus HR Solutions guides organizations through HR technology selection, HRMS implementation, workflow automation, and digital HR transformation.",
};

export default function HrTechnologyAutomationAdvisoryPage() {
  return <HrTechnologyAutomationAdvisoryClient />;
}
