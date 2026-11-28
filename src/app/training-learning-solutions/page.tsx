import type { Metadata } from "next";
import TrainingLearningSolutionsClient from "@/components/TrainingLearningSolutionsClient";

export const metadata: Metadata = {
  title:
    "Competency Frameworks, Behavioral Training & Learning Calendars — VirtusHR",
  description:
    "Virtus HR Solutions designs competency frameworks, delivers behavioral training programmes, and creates strategic learning calendars aligned with business priorities.",
};

export default function TrainingLearningSolutionsPage() {
  return <TrainingLearningSolutionsClient />;
}
