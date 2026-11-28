"use client";

import { useMemo, useState } from "react";
import { useAdminData } from "@/components/admin/AdminContext";
import AdminFilterToolbar, {
  type FilterGroup,
  type FilterOption,
} from "@/components/admin/AdminFilterToolbar";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import CandidateCard from "@/components/admin/CandidateCard";
import CandidateDetailDrawer from "@/components/admin/CandidateDetailDrawer";
import {
  CANDIDATE_AVAILABILITIES,
  CANDIDATE_STATUSES,
} from "@/components/admin/adminStyles";
import type { CandidateAvailability, CandidateStatus } from "@/types/admin";

type StatusFilter = "All" | CandidateStatus;
type AvailabilityFilter = "All" | CandidateAvailability;

export default function AdminCandidatesPage() {
  const { candidates, updateCandidateStatus, updateCandidateNotes } =
    useAdminData();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [availabilityFilter, setAvailabilityFilter] =
    useState<AvailabilityFilter>("All");
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );

  const filterGroups = useMemo<FilterGroup[]>(() => {
    const statusCounts: Record<CandidateStatus, number> = {
      New: 0,
      Reviewing: 0,
      Shortlisted: 0,
      Interviewing: 0,
      Placed: 0,
      Rejected: 0,
    };
    const availCounts: Record<CandidateAvailability, number> = {
      Immediate: 0,
      "15 Days": 0,
      "30 Days": 0,
      "60 Days": 0,
    };

    for (const c of candidates) {
      statusCounts[c.status] += 1;
      availCounts[c.availability] += 1;
    }

    const statusOptions: FilterOption[] = [
      { value: "All", label: "All Statuses", count: candidates.length },
      ...CANDIDATE_STATUSES.map((status) => ({
        value: status,
        label: status,
        count: statusCounts[status],
      })),
    ];

    const availabilityOptions: FilterOption[] = [
      { value: "All", label: "Any Availability", count: candidates.length },
      ...CANDIDATE_AVAILABILITIES.map((avail) => ({
        value: avail,
        label: avail,
        count: availCounts[avail],
      })),
    ];

    return [
      {
        id: "status",
        label: "Status",
        value: statusFilter,
        options: statusOptions,
        onChange: (val) => setStatusFilter(val as StatusFilter),
      },
      {
        id: "availability",
        label: "Availability",
        value: availabilityFilter,
        options: availabilityOptions,
        onChange: (val) => setAvailabilityFilter(val as AvailabilityFilter),
      },
    ];
  }, [candidates, statusFilter, availabilityFilter]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return candidates.filter((c) => {
      const matchesStatus =
        statusFilter === "All" || c.status === statusFilter;
      if (!matchesStatus) return false;

      const matchesAvailability =
        availabilityFilter === "All" || c.availability === availabilityFilter;
      if (!matchesAvailability) return false;

      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.currentJobTitle.toLowerCase().includes(q) ||
        c.currentCityState.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.preferredIndustry.toLowerCase().includes(q) ||
        c.keySkills.some((skill) => skill.toLowerCase().includes(q))
      );
    });
  }, [candidates, searchQuery, statusFilter, availabilityFilter]);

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
        searchPlaceholder="Search name, role, city, skill..."
        filterGroups={filterGroups}
      />

      {filteredCandidates.length === 0 ? (
        <div className="rounded-2xl border border-[#ECEEF4] py-[48px] px-[24px] text-center space-y-[10px]">
          <p className="font-heading text-[15px] font-semibold text-[#161822]">
            No matching candidates
          </p>
          <p className="text-[13px] text-[#8E95AA] max-w-[360px] mx-auto">
            Try clearing your search term or switching the status/availability
            filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("All");
              setAvailabilityFilter("All");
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
