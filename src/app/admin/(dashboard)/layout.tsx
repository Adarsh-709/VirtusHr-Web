import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminProvider } from "@/components/admin/AdminContext";
import AdminIdleTimeout from "@/components/admin/AdminIdleTimeout";
import AdminShell from "@/components/admin/AdminShell";
import { AdminThemeProvider } from "@/components/admin/AdminThemeContext";
import {
  fetchCandidatesAction,
  fetchRecruiterRequestsAction,
} from "@/lib/actions/portalActions";
import { requireAdminUser, resolveAdminRole } from "@/lib/supabase/adminAuth";
import type { AdminActivityItem } from "@/types/admin";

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
  const adminUser = await requireAdminUser();
  if (!adminUser) {
    redirect("/admin/login");
  }

  const userRole = resolveAdminRole(adminUser);

  const [candidates, requisitions] = await Promise.all([
    fetchCandidatesAction(),
    fetchRecruiterRequestsAction(),
  ]);

  const combinedActivity: AdminActivityItem[] = [
    ...candidates.map((cand) => ({
      id: `cand-${cand.id}`,
      timeLabel: cand.appliedDate,
      description: `${cand.fullName} registered for ${
        cand.currentJobTitle || cand.industry
      }`,
      category:
        cand.status === "Placed"
          ? ("placement" as const)
          : ("candidate" as const),
      createdAt: cand.createdAt ?? cand.appliedDate,
    })),
    ...requisitions.map((req) => ({
      id: `req-${req.id}`,
      timeLabel: req.submittedDate,
      description: `${req.companyName} posted ${req.jobTitle} mandate`,
      category: "requisition" as const,
      createdAt: req.createdAt ?? req.submittedDate,
    })),
  ]
    .sort((a, b) => {
      const timeA = Date.parse(a.createdAt) || 0;
      const timeB = Date.parse(b.createdAt) || 0;
      return timeB - timeA;
    })
    .slice(0, 5);

  return (
    <AdminThemeProvider>
      <AdminProvider
        userRole={userRole}
        initialCandidates={candidates}
        initialRequisitions={requisitions}
      >
        <AdminIdleTimeout />
        <AdminShell
          adminEmail={adminUser.email ?? "admin@virtushrsolutions.com"}
          recentActivity={combinedActivity}
        >
          {children}
        </AdminShell>
      </AdminProvider>
    </AdminThemeProvider>
  );
}
