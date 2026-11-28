import type { Metadata } from "next";
import ResourcesClient from "@/components/ResourcesClient";

export const metadata: Metadata = {
  title: "Insights and Resources — VirtusHR | Knowledge Hub",
  description:
    "Practical HR insights, guidance, and perspectives to help organizations and leaders make informed people decisions.",
};

export default function ResourcesPage() {
  return <ResourcesClient />;
}
