"use client";

import { useEffect, useMemo, useState } from "react";
import { Users } from "lucide-react";
import AdminEmptyState from "@/components/admin/AdminEmptyState";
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
  formatCandidateLocation,
} from "@/components/admin/adminStyles";
import { useCandidateMutations } from "@/components/admin/usePortalMutations";
import type {
  Candidate,
  CandidateAvailability,
  CandidateStatus,
} from "@/types/admin";

type StatusFilter = "All" | CandidateStatus;
type AvailabilityFilter = "All" | CandidateAvailability;

interface AdminCandidatesClientProps {
  initialCandidates: Candidate[];
}

export default function AdminCandidatesClient({
  initialCandidates,
}: AdminCandidatesClientProps) {
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [availabilityFilter, setAvailabilityFilter] =
    useState<AvailabilityFilter>("All");
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );

  useEffect(() => {
    setCandidates(initialCandidates);
  }, [initialCandidates]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearchQuery(q);
  }, []);

  const { handleUpdateCandidateStatus, handleSaveCandidateNotes } =
    useCandidateMutations(candidates, setCandidates);

  const filterGroups = useMemo<FilterGroup[]>(() => {
    const statusCounts: Record<CandidateStatus, number> = {
      New: 0,
      Reviewing: 0,
      Shortlisted: 0,
      Interviewing: 0,
      Placed: 0,
      Rejected: 0,
    };
    const availCounts: Record<string, number> = {};

    for (const c of candidates) {
      statusCounts[c.status] += 1;
      availCounts[c.availability] = (availCounts[c.availability] ?? 0) + 1;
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
        count: availCounts[avail] ?? 0,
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
        formatCandidateLocation(c).toLowerCase().includes(q) ||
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

      {candidates.length === 0 ? (
        <AdminEmptyState icon={Users} title="No candidate registrations yet" />
      ) : filteredCandidates.length === 0 ? (
        <AdminEmptyState
          icon={Users}
          title="No matching candidates"
          subtitle="Try clearing your search term or switching the status/availability filters."
          action={
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("All");
                setAvailabilityFilter("All");
              }}
              className="inline-flex items-center px-[16px] py-[8px] rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[13px] font-medium hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors"
            >
              Reset filters
            </button>
          }
        />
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
        onUpdateStatus={handleUpdateCandidateStatus}
        onSaveNotes={handleSaveCandidateNotes}
      />
    </div>
  );
}
