"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAdminData } from "@/components/admin/AdminContext";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import CandidateCard from "@/components/admin/CandidateCard";
import CandidateDetailDrawer from "@/components/admin/CandidateDetailDrawer";
import RequisitionCard from "@/components/admin/RequisitionCard";
import RequisitionDetailDrawer from "@/components/admin/RequisitionDetailDrawer";

export default function AdminOverviewPage() {
  const {
    candidates,
    recruiters,
    updateCandidateStatus,
    updateCandidateNotes,
    updateRecruiterStatus,
    updateRecruiterNotes,
  } = useAdminData();

  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );
  const [selectedRequisitionId, setSelectedRequisitionId] = useState<
    string | null
  >(null);

  const recentCandidates = useMemo(() => candidates.slice(0, 3), [candidates]);
  const latestMandates = useMemo(() => recruiters.slice(0, 2), [recruiters]);

  const activeCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId]
  );

  const activeRequisition = useMemo(
    () => recruiters.find((r) => r.id === selectedRequisitionId) ?? null,
    [recruiters, selectedRequisitionId]
  );

  return (
    <div>
      <AdminPageHeader title="Overview" sectionLabel="Overview" />

      <div className="mt-[28px] space-y-[36px]">
        {/* Section 1: Recent Candidates */}
        <section aria-labelledby="recent-candidates-heading">
          <div className="flex items-center justify-between gap-[12px] mb-[18px]">
            <h2
              id="recent-candidates-heading"
              className="font-heading text-[16px] font-semibold text-[#161822]"
            >
              Recent Candidates
            </h2>
            <Link
              href="/admin/candidates"
              className="text-[13px] font-medium text-[#4B4AEF] hover:underline whitespace-nowrap"
            >
              View all &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[18px]">
            {recentCandidates.map((cand) => (
              <CandidateCard
                key={cand.id}
                candidate={cand}
                onSelect={(c) => setSelectedCandidateId(c.id)}
              />
            ))}
          </div>
        </section>

        {/* Section 2: Active Requisitions */}
        <section aria-labelledby="active-mandates-heading">
          <div className="flex items-center justify-between gap-[12px] mb-[18px]">
            <h2
              id="active-mandates-heading"
              className="font-heading text-[16px] font-semibold text-[#161822]"
            >
              Active Requisitions
            </h2>
            <Link
              href="/admin/recruiters"
              className="text-[13px] font-medium text-[#4B4AEF] hover:underline whitespace-nowrap"
            >
              View all &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[18px]">
            {latestMandates.map((req) => (
              <RequisitionCard
                key={req.id}
                requisition={req}
                onSelect={(r) => setSelectedRequisitionId(r.id)}
              />
            ))}
          </div>
        </section>
      </div>

      <CandidateDetailDrawer
        candidate={activeCandidate}
        onClose={() => setSelectedCandidateId(null)}
        onUpdateStatus={updateCandidateStatus}
        onSaveNotes={updateCandidateNotes}
      />

      <RequisitionDetailDrawer
        requisition={activeRequisition}
        onClose={() => setSelectedRequisitionId(null)}
        onUpdateStatus={updateRecruiterStatus}
        onSaveNotes={updateRecruiterNotes}
      />
    </div>
  );
}
