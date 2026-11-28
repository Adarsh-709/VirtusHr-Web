import type { Metadata } from "next";
import RecruitmentStaffingClient from "@/components/RecruitmentStaffingClient";

export const metadata: Metadata = {
  title: "Recruitment and Staffing Solutions — VirtusHR | Virtus HR Solutions",
  description:
    "Virtus HR Solutions helps organizations attract, evaluate, and hire the right talent through structured and ethical recruitment practices.",
};

export default function RecruitmentStaffingPage() {
  return <RecruitmentStaffingClient />;
}
