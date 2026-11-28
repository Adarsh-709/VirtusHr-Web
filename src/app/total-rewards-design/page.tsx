import type { Metadata } from "next";
import TotalRewardsDesignClient from "@/components/TotalRewardsDesignClient";

export const metadata: Metadata = {
  title:
    "Total Rewards Design — VirtusHR | Holistic Rewards Architecture & EVP",
  description:
    "Virtus HR Solutions designs comprehensive total rewards strategies encompassing compensation, benefits, variable pay, recognition programmes, and employee value propositions.",
};

export default function TotalRewardsDesignPage() {
  return <TotalRewardsDesignClient />;
}
