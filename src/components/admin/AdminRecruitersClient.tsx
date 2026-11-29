"use client";

import { useEffect, useMemo, useState } from "react";
import { Briefcase } from "lucide-react";
import AdminEmptyState from "@/components/admin/AdminEmptyState";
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
import { useRecruiterMutations } from "@/components/admin/usePortalMutations";
import type {
  RecruiterRequest,
  RecruiterRequestStatus,
  WorkMode,
} from "@/types/admin";

type StatusFilter = "All" | RecruiterRequestStatus;
type WorkModeFilter = "All" | WorkMode;
type IndustryFilter = (typeof INDUSTRY_FILTERS)[number];

interface AdminRecruitersClientProps {
  initialRequisitions: RecruiterRequest[];
}

export default function AdminRecruitersClient({
  initialRequisitions,
}: AdminRecruitersClientProps) {
  const [recruiters, setRecruiters] =
    useState<RecruiterRequest[]>(initialRequisitions);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [workModeFilter, setWorkModeFilter] = useState<WorkModeFilter>("All");
  const [industryFilter, setIndustryFilter] = useState<IndustryFilter>("All");
  const [selectedRequisitionId, setSelectedRequisitionId] = useState<
    string | null
  >(null);

  useEffect(() => {
    setRecruiters(initialRequisitions);
  }, [initialRequisitions]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearchQuery(q);
  }, []);

  const { handleUpdateRecruiterStatus, handleSaveRecruiterNotes } =
    useRecruiterMutations(recruiters, setRecruiters);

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

      {recruiters.length === 0 ? (
        <AdminEmptyState
          icon={Briefcase}
          title="No recruiter requisitions yet"
        />
      ) : filteredRequisitions.length === 0 ? (
        <AdminEmptyState
          icon={Briefcase}
          title="No matching mandates"
          subtitle="Try clearing your search input or resetting the active filters."
          action={
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("All");
                setWorkModeFilter("All");
                setIndustryFilter("All");
              }}
              className="inline-flex items-center px-[16px] py-[8px] rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[13px] font-medium hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors"
            >
              Reset filters
            </button>
          }
        />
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
        onUpdateStatus={handleUpdateRecruiterStatus}
        onSaveNotes={handleSaveRecruiterNotes}
      />
    </div>
  );
}
