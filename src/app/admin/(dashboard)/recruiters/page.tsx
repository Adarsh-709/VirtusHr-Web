"use client";

import { useMemo, useState } from "react";
import { useAdminData } from "@/components/admin/AdminContext";
import AdminFilterToolbar, {
  type FilterGroup,
  type FilterOption,
} from "@/components/admin/AdminFilterToolbar";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import RequisitionCard from "@/components/admin/RequisitionCard";
import RequisitionDetailDrawer from "@/components/admin/RequisitionDetailDrawer";
import {
  INDUSTRY_FILTERS,
  RECRUITER_STATUSES,
  WORK_MODES,
} from "@/components/admin/adminStyles";
import type { RecruiterRequestStatus, WorkMode } from "@/types/admin";

type StatusFilter = "All" | RecruiterRequestStatus;
type WorkModeFilter = "All" | WorkMode;
type IndustryFilter = (typeof INDUSTRY_FILTERS)[number];

export default function AdminRecruitersPage() {
  const { recruiters, updateRecruiterStatus, updateRecruiterNotes } =
    useAdminData();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [workModeFilter, setWorkModeFilter] = useState<WorkModeFilter>("All");
  const [industryFilter, setIndustryFilter] = useState<IndustryFilter>("All");
  const [selectedRequisitionId, setSelectedRequisitionId] = useState<
    string | null
  >(null);

  const filterGroups = useMemo<FilterGroup[]>(() => {
    const statusCounts: Record<RecruiterRequestStatus, number> = {
      New: 0,
      Contacted: 0,
      Sourcing: 0,
      "Shortlist Sent": 0,
      Closed: 0,
    };
    const modeCounts: Record<WorkMode, number> = {
      "On-site": 0,
      Hybrid: 0,
      Remote: 0,
    };
    const industryCounts: Record<string, number> = { All: recruiters.length };

    for (const r of recruiters) {
      statusCounts[r.status] += 1;
      modeCounts[r.workMode] += 1;
      industryCounts[r.industry] = (industryCounts[r.industry] ?? 0) + 1;
    }

    const statusOptions: FilterOption[] = [
      { value: "All", label: "All Statuses", count: recruiters.length },
      ...RECRUITER_STATUSES.map((status) => ({
        value: status,
        label: status,
        count: statusCounts[status],
      })),
    ];

    const workModeOptions: FilterOption[] = [
      { value: "All", label: "Any Work Mode", count: recruiters.length },
      ...WORK_MODES.map((mode) => ({
        value: mode,
        label: mode,
        count: modeCounts[mode],
      })),
    ];

    const industryOptions: FilterOption[] = INDUSTRY_FILTERS.map((ind) => ({
      value: ind,
      label: ind === "All" ? "All Industries" : ind,
      count: industryCounts[ind] ?? 0,
    }));

    return [
      {
        id: "status",
        label: "Status",
        value: statusFilter,
        options: statusOptions,
        onChange: (val) => setStatusFilter(val as StatusFilter),
      },
      {
        id: "workMode",
        label: "Work Mode",
        value: workModeFilter,
        options: workModeOptions,
        onChange: (val) => setWorkModeFilter(val as WorkModeFilter),
      },
      {
        id: "industry",
        label: "Industry",
        value: industryFilter,
        options: industryOptions,
        onChange: (val) => setIndustryFilter(val as IndustryFilter),
      },
    ];
  }, [recruiters, statusFilter, workModeFilter, industryFilter]);

  const filteredRequisitions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recruiters.filter((req) => {
      const matchesStatus =
        statusFilter === "All" || req.status === statusFilter;
      if (!matchesStatus) return false;

      const matchesMode =
        workModeFilter === "All" || req.workMode === workModeFilter;
      if (!matchesMode) return false;

      const matchesIndustry =
        industryFilter === "All" || req.industry === industryFilter;
      if (!matchesIndustry) return false;

      if (!q) return true;
      return (
        req.companyName.toLowerCase().includes(q) ||
        req.jobTitle.toLowerCase().includes(q) ||
        req.location.toLowerCase().includes(q) ||
        req.mandatorySkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [recruiters, searchQuery, statusFilter, workModeFilter, industryFilter]);

  const activeRequisition = useMemo(
    () => recruiters.find((r) => r.id === selectedRequisitionId) ?? null,
    [recruiters, selectedRequisitionId]
  );

  const helperText =
    filteredRequisitions.length === 1
      ? "Showing 1 mandate"
      : `Showing ${filteredRequisitions.length} mandates`;

  return (
    <div>
      <AdminPageHeader title="Requisitions" sectionLabel="Requisitions" />

      <AdminFilterToolbar
        heading="Client Mandates"
        helperText={helperText}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search company, title, city, skill..."
        filterGroups={filterGroups}
      />

      {filteredRequisitions.length === 0 ? (
        <div className="rounded-2xl border border-[#ECEEF4] py-[48px] px-[24px] text-center space-y-[10px]">
          <p className="font-heading text-[15px] font-semibold text-[#161822]">
            No matching mandates
          </p>
          <p className="text-[13px] text-[#8E95AA] max-w-[360px] mx-auto">
            Try clearing your search input or resetting the active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("All");
              setWorkModeFilter("All");
              setIndustryFilter("All");
            }}
            className="mt-[6px] inline-flex items-center px-[16px] py-[8px] rounded-lg bg-[#F3F4FF] text-[#4B4AEF] text-[13px] font-medium hover:bg-[#E7E9FF] transition-colors"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[18px]">
          {filteredRequisitions.map((req) => (
            <RequisitionCard
              key={req.id}
              requisition={req}
              onSelect={(r) => setSelectedRequisitionId(r.id)}
            />
          ))}
        </div>
      )}

      <RequisitionDetailDrawer
        requisition={activeRequisition}
        onClose={() => setSelectedRequisitionId(null)}
        onUpdateStatus={updateRecruiterStatus}
        onSaveNotes={updateRecruiterNotes}
      />
    </div>
  );
}
