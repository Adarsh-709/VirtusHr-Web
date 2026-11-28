import type { Metadata } from "next";
import OrganizationalDesignClient from "@/components/OrganizationalDesignClient";

export const metadata: Metadata = {
  title:
    "Organizational Design & Structure — VirtusHR | Clear, Scalable Org Frameworks",
  description:
    "Virtus HR Solutions helps organizations design clear, scalable structures that support accountability, performance, and growth.",
};

export default function OrganizationalDesignPage() {
  return <OrganizationalDesignClient />;
}
