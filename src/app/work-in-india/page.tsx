import type { Metadata } from "next";
import WorkInIndiaClient from "@/components/WorkInIndiaClient";

export const metadata: Metadata = {
  title: "Work in India — Coming Soon | Virtus HR Solutions",
  description:
    "Explore verified career opportunities across India with Virtus HR Solutions. Register your candidate profile to be matched with upcoming roles.",
};

export default function WorkInIndiaPage() {
  return <WorkInIndiaClient />;
}
