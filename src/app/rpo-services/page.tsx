import type { Metadata } from "next";
import RpoServicesClient from "@/components/RpoServicesClient";

export const metadata: Metadata = {
  title: "RPO Services — VirtusHR | Recruitment Process Outsourcing",
  description:
    "Virtus HR Solutions delivers comprehensive RPO services that scale with your hiring needs, acting as a strategic extension of your HR team.",
};

export default function RpoServicesPage() {
  return <RpoServicesClient />;
}
