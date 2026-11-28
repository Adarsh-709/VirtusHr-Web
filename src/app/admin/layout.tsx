import type { Metadata } from "next";
import { AdminProvider } from "@/components/admin/AdminContext";
import AdminShell from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Virtus Admin | HR Portal",
  description:
    "Internal candidate pool and recruiter requisition management portal for Virtus HR Solutions.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AdminProvider>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
