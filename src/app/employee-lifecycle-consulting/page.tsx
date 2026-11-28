import type { Metadata } from "next";
import EmployeeLifecycleConsultingClient from "@/components/EmployeeLifecycleConsultingClient";

export const metadata: Metadata = {
  title:
    "Employee Lifecycle Consulting — VirtusHR | End-to-End Employee Journey Design",
  description:
    "Virtus HR Solutions helps organizations design employee journeys that improve engagement, performance, and long-term retention.",
};

export default function EmployeeLifecycleConsultingPage() {
  return <EmployeeLifecycleConsultingClient />;
}
