import AdminOverviewClient from "@/components/admin/AdminOverviewClient";
import {
  fetchCandidatesAction,
  fetchRecruiterRequestsAction,
} from "@/lib/actions/portalActions";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [candidates, requisitions] = await Promise.all([
    fetchCandidatesAction(),
    fetchRecruiterRequestsAction(),
  ]);

  return (
    <AdminOverviewClient
      initialCandidates={candidates}
      initialRequisitions={requisitions}
    />
  );
}
