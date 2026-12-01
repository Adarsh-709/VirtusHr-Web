import type { Metadata } from "next";
import SetPasswordClient from "./SetPasswordClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Set Password | Virtus HR Admin Portal",
  description:
    "Set your password to activate access to the Virtus HR Solutions internal administration portal.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SetPasswordPage() {
  return <SetPasswordClient />;
}
