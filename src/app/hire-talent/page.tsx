import type { Metadata } from "next";
import HireTalentClient from "@/components/HireTalentClient";

export const metadata: Metadata = {
  title: "Hire a Talent | Virtus HR Solutions",
  description:
    "Submit your hiring requisition to Virtus HR Solutions to connect with pre-vetted, dependable professionals across India.",
};

export default function HireTalentPage() {
  return <HireTalentClient />;
}
