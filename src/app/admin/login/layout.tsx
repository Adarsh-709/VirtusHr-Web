import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Login | VirtusHR",
  description:
    "Sign in to access the Virtus HR Solutions internal administration portal.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
