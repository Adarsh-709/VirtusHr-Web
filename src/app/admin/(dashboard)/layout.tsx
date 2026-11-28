import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminProvider } from "@/components/admin/AdminContext";
import AdminShell from "@/components/admin/AdminShell";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Virtus Admin | HR Portal",
  description:
    "Internal candidate pool and recruiter requisition management portal for Virtus HR Solutions.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  return (
    <AdminProvider>
      <AdminShell adminEmail={user.email ?? "admin@virtushrsolutions.com"}>
        {children}
      </AdminShell>
    </AdminProvider>
  );
}
