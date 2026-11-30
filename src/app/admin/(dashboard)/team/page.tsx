import { redirect } from "next/navigation";
import TeamManagementClient from "@/components/admin/TeamManagementClient";
import { fetchTeamMembersAction } from "@/lib/actions/teamActions";
import { isSuperAdminUser, requireAdminUser } from "@/lib/supabase/adminAuth";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const adminUser = await requireAdminUser();
  if (!adminUser) {
    redirect("/admin/login");
  }

  if (!isSuperAdminUser(adminUser)) {
    redirect("/admin");
  }

  const members = await fetchTeamMembersAction();

  return (
    <TeamManagementClient
      initialMembers={members}
      currentUserId={adminUser.id}
    />
  );
}
