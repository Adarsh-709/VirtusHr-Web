import type { Metadata } from "next";
import HrStrategyAdvisoryClient from "@/components/HrStrategyAdvisoryClient";

export const metadata: Metadata = {
  title: "HR Strategy & Advisory — VirtusHR | Strategic People & Business Alignment",
  description:
    "Virtus HR Solutions helps organizations design HR strategies that align people, performance, and processes with long-term business goals.",
};

export default function HrStrategyAdvisoryPage() {
  return <HrStrategyAdvisoryClient />;
}
