import type { Metadata } from "next";
import AboutClient from "@/components/AboutClient";

export const metadata: Metadata = {
  title: "About Us — VirtusHR | Strategic HR Consulting & Recruitment Solutions",
  description:
    "Learn about Virtus HR Solutions — our mission, ethical recruitment standards, and workforce hubs in Siliguri and Kolkata serving employers across India.",
};

export default function AboutPage() {
  return <AboutClient />;
}
