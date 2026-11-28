"use client";

import { useMemo, useState } from "react";
import { useAdminData } from "@/components/admin/AdminContext";
import AdminFilterToolbar, {
  type FilterOption,
} from "@/components/admin/AdminFilterToolbar";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import CandidateCard from "@/components/admin/CandidateCard";
import CandidateDetailDrawer from "@/components/admin/CandidateDetailDrawer";
import { CANDIDATE_STATUSES } from "@/components/admin/adminStyles";
import type { CandidateStatus } from "@/types/admin";

type StatusFilter = "All" | CandidateStatus;

export default function AdminCandidatesPage() {
  const { candidates, updateCandidateStatus, updateCandidateNotes } =
    useAdminData();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );

  const filterOptions = useMemo<FilterOption<StatusFilter>[]>(() => {
    const counts: Record<CandidateStatus, number> = {
      New: 0,
      Reviewing: 0,
      Shortlisted: 0,
      Interviewing: 0,
      Placed: 0,
      Rejected: 0,
    };
    for (const c of candidates) {
      counts[c.status] += 1;
    }

    return [
      { value: "All", label: "All Statuses", count: candidates.length },
      ...CANDIDATE_STATUSES.map((status) => ({
        value: status as StatusFilter,
        label: status,
        count: counts[status],
      })),
    ];
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return candidates.filter((c) => {
      const matchesStatus =
        statusFilter === "All" || c.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.targetRole.toLowerCase().includes(q) ||
        c.currentLocation.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q)
      );
    });
  }, [candidates, searchQuery, statusFilter]);

  const activeCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId]
  );

  const helperText =
    filteredCandidates.length === 1
      ? "Showing 1 profile"
      : `Showing ${filteredCandidates.length} profiles`;

  return (
    <div>
      <AdminPageHeader title="Candidates" sectionLabel="Candidates" />

      <AdminFilterToolbar
        heading="All Candidates"
        helperText={helperText}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search name, role, city..."
        filterLabel="Filter by Status"
        filterValue={statusFilter}
        filterOptions={filterOptions}
        onFilterChange={setStatusFilter}
      />

      {filteredCandidates.length === 0 ? (
        <div className="rounded-2xl border border-[#ECEEF4] py-[48px] px-[24px] text-center space-y-[10px]">
          <p className="font-heading text-[15px] font-semibold text-[#161822]">
            No matching candidates
          </p>
          <p className="text-[13px] text-[#8E95AA] max-w-[360px] mx-auto">
            Try clearing your search term or switching the status filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("All");
            }}
            className="mt-[6px] inline-flex items-center px-[16px] py-[8px] rounded-lg bg-[#F3F4FF] text-[#4B4AEF] text-[13px] font-medium hover:bg-[#E7E9FF] transition-colors"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[18px]">
          {filteredCandidates.map((cand) => (
            <CandidateCard
              key={cand.id}
              candidate={cand}
              onSelect={(c) => setSelectedCandidateId(c.id)}
            />
          ))}
        </div>
      )}

      <CandidateDetailDrawer
        candidate={activeCandidate}
        onClose={() => setSelectedCandidateId(null)}
        onUpdateStatus={updateCandidateStatus}
        onSaveNotes={updateCandidateNotes}
      />
    </div>
  );
}
