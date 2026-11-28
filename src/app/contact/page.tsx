import type { Metadata } from "next";
import ContactClient from "@/components/ContactClient";

export const metadata: Metadata = {
  title: "Contact Us — VirtusHR | Virtus HR Solutions",
  description:
    "Get in touch with Virtus HR Solutions to discuss HR consulting, recruitment services, or general enquiries across India.",
};

export default function ContactPage() {
  return <ContactClient />;
}
