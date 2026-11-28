import type { Metadata } from "next";
import HrConsultingClient from "@/components/HrConsultingClient";

export const metadata: Metadata = {
  title: "HR Consulting — VirtusHR | Strategic HR Consulting for Growing Organizations",
  description:
    "Virtus HR Solutions partners with organizations to design, strengthen, and evolve their people systems—from organizational design and performance management to ESOPs and compliance.",
};

export default function HrConsultingPage() {
  return <HrConsultingClient />;
}
