import type { Metadata } from "next";
import PerformanceManagementClient from "@/components/PerformanceManagementClient";

export const metadata: Metadata = {
  title:
    "Performance Management Systems — VirtusHR | Goal Alignment & KRA/KPI Frameworks",
  description:
    "Virtus HR Solutions helps organizations design performance systems that drive accountability, alignment, and sustained results.",
};

export default function PerformanceManagementPage() {
  return <PerformanceManagementClient />;
}
