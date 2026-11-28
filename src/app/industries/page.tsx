import type { Metadata } from "next";
import IndustriesClient from "@/components/IndustriesClient";

export const metadata: Metadata = {
  title: "Industries We Serve — VirtusHR | Cross-Industry HR Expertise",
  description:
    "Virtus HR Solutions supports organizations across manufacturing, IT, healthcare, logistics, retail, education, professional services, and SMEs.",
};

export default function IndustriesPage() {
  return <IndustriesClient />;
}
