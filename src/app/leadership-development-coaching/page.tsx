import type { Metadata } from "next";
import LeadershipDevelopmentCoachingClient from "@/components/LeadershipDevelopmentCoachingClient";

export const metadata: Metadata = {
  title:
    "Leadership Development & Coaching — VirtusHR | Executive & Manager Capability",
  description:
    "Virtus HR Solutions develops leaders at every level through structured leadership programmes, manager effectiveness training, executive coaching, and succession planning.",
};

export default function LeadershipDevelopmentCoachingPage() {
  return <LeadershipDevelopmentCoachingClient />;
}
