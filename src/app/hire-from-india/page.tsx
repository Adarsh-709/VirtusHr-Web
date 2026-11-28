import type { Metadata } from "next";
import HireFromIndiaClient from "@/components/HireFromIndiaClient";

export const metadata: Metadata = {
  title: "Hire from India — VirtusHR | Global Talent Sourcing & Compliance",
  description:
    "Access skilled Indian professionals for your global operations with complete support for talent sourcing, work visas, and compliance management.",
};

export default function HireFromIndiaPage() {
  return <HireFromIndiaClient />;
}
