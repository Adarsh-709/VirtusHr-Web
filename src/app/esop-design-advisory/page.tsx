import type { Metadata } from "next";
import EsopDesignAdvisoryClient from "@/components/EsopDesignAdvisoryClient";

export const metadata: Metadata = {
  title:
    "ESOP Design & Advisory — VirtusHR | Employee Stock Ownership Plans",
  description:
    "Virtus HR Solutions provides end-to-end ESOP design, structuring, vesting framework development, taxation advisory, and implementation support.",
};

export default function EsopDesignAdvisoryPage() {
  return <EsopDesignAdvisoryClient />;
}
