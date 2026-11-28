import type { Metadata } from "next";
import CandidateRegistrationClient from "@/components/CandidateRegistrationClient";

export const metadata: Metadata = {
  title: "Candidate Registration | Virtus HR Solutions",
  description:
    "Register your profile with Virtus HR Solutions to explore structured, confidential job opportunities across India.",
};

export default function CandidateRegistrationPage() {
  return <CandidateRegistrationClient />;
}
