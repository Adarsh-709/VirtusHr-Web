"use client";

import { useMemo, useState } from "react";
import { useAdminData } from "@/components/admin/AdminContext";
import AdminFilterToolbar, {
  type FilterOption,
} from "@/components/admin/AdminFilterToolbar";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import RequisitionCard from "@/components/admin/RequisitionCard";
import RequisitionDetailDrawer from "@/components/admin/RequisitionDetailDrawer";
import { INDUSTRY_FILTERS } from "@/components/admin/adminStyles";

type IndustryFilter = (typeof INDUSTRY_FILTERS)[number];

export default function AdminRecruitersPage() {
  const { recruiters, updateRecruiterStatus } = useAdminData();

  const [searchQuery, setSearchQuery] = useState("");
  const [industryFilter, setIndustryFilter] = useState<IndustryFilter>("All");
  const [selectedRequisitionId, setSelectedRequisitionId] = useState<
    string | null
  >(null);

  const filterOptions = useMemo<FilterOption<IndustryFilter>[]>(() => {
    const counts: Record<string, number> = { All: recruiters.length };
    for (const req of recruiters) {
      counts[req.industry] = (counts[req.industry] ?? 0) + 1;
    }

    return INDUSTRY_FILTERS.map((ind) => ({
      value: ind,
      label: ind === "All" ? "All Industries" : ind,
      count: counts[ind] ?? 0,
    }));
  }, [recruiters]);

  const filteredRequisitions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recruiters.filter((req) => {
      const matchesIndustry =
        industryFilter === "All" || req.industry === industryFilter;
      if (!matchesIndustry) return false;
      if (!q) return true;
      return (
        req.companyName.toLowerCase().includes(q) ||
        req.requiredRole.toLowerCase().includes(q) ||
        req.location.toLowerCase().includes(q) ||
        req.skillsNeeded.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [recruiters, searchQuery, industryFilter]);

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
        searchPlaceholder="Search company or role..."
        filterLabel="Filter by Industry"
        filterValue={industryFilter}
        filterOptions={filterOptions}
        onFilterChange={setIndustryFilter}
      />

      {filteredRequisitions.length === 0 ? (
        <div className="rounded-2xl border border-[#ECEEF4] py-[48px] px-[24px] text-center space-y-[10px]">
          <p className="font-heading text-[15px] font-semibold text-[#161822]">
            No matching mandates
          </p>
          <p className="text-[13px] text-[#8E95AA] max-w-[360px] mx-auto">
            Try clearing your search input or changing the industry filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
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
      />
    </div>
  );
}
