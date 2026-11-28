import AdminCandidatesClient from "@/components/admin/AdminCandidatesClient";
import { fetchCandidatesAction } from "@/lib/actions/portalActions";

export const dynamic = "force-dynamic";

export default async function AdminCandidatesPage() {
  const candidates = await fetchCandidatesAction();

  return <AdminCandidatesClient initialCandidates={candidates} />;
}
