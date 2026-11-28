import type { Metadata } from "next";
import CompensationRestructuringClient from "@/components/CompensationRestructuringClient";

export const metadata: Metadata = {
  title:
    "Compensation Restructuring — VirtusHR | Market-Competitive Salary Architecture",
  description:
    "Virtus HR Solutions redesigns compensation structures through wage structure redesign, grade architecture development, and salary benchmarking.",
};

export default function CompensationRestructuringPage() {
  return <CompensationRestructuringClient />;
}
