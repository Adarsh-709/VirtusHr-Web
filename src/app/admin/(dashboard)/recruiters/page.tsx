import AdminRecruitersClient from "@/components/admin/AdminRecruitersClient";
import { fetchRecruiterRequestsAction } from "@/lib/actions/portalActions";

export const dynamic = "force-dynamic";

export default async function AdminRecruitersPage() {
  const requisitions = await fetchRecruiterRequestsAction();

  return <AdminRecruitersClient initialRequisitions={requisitions} />;
}
