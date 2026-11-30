"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Briefcase,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import AdminEmptyState from "@/components/admin/AdminEmptyState";
import RequisitionDeleteModal from "@/components/admin/RequisitionDeleteModal";
import RequisitionDetailDrawer from "@/components/admin/RequisitionDetailDrawer";
import RequisitionRowActionMenu, {
  type RequisitionMenuAnchor,
} from "@/components/admin/RequisitionRowActionMenu";
import { RecruiterStatusBadge } from "@/components/admin/StatusBadge";
import {
  RECRUITER_STATUSES,
  getInitials,
} from "@/components/admin/adminStyles";
import { useRecruiterMutations } from "@/components/admin/usePortalMutations";
import type { RecruiterRequest, RecruiterRequestStatus } from "@/types/admin";

type StatusFilter = "All" | RecruiterRequestStatus;
type SortKey =
  | "company"
  | "role"
  | "industry"
  | "urgency"
  | "status"
  | "submitted";
type SortDirection = "asc" | "desc";

const PAGE_SIZE = 10;

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const STATUS_SORT_ORDER: Record<RecruiterRequestStatus, number> = {
  New: 0,
  Contacted: 1,
  Sourcing: 2,
  "Shortlist Sent": 3,
  Closed: 4,
};

const STATUS_TABS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: "All", label: "All" },
  ...RECRUITER_STATUSES.map((status) => ({ value: status, label: status })),
];

type UrgencyTier = "high" | "medium" | "standard";

function classifyUrgency(timeline: string): {
  tier: UrgencyTier;
  rank: number;
} {
  const lower = timeline.trim().toLowerCase();
  if (
    lower.includes("immediate") ||
    lower.includes("urgent") ||
    lower.includes("asap") ||
    lower.includes("1 week") ||
    lower.includes("7 day")
  ) {
    return { tier: "high", rank: 0 };
  }
  if (
    lower.includes("15 day") ||
    lower.includes("2 week") ||
    lower.includes("within 2") ||
    lower.includes("30 day") ||
    lower.includes("1 month") ||
    lower.includes("this month") ||
    lower.includes("within a month")
  ) {
    return { tier: "medium", rank: 1 };
  }
  return { tier: "standard", rank: 2 };
}

function getUrgencyBadgeClass(timeline: string): string {
  const { tier } = classifyUrgency(timeline);
  if (tier === "high") {
    return "border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300";
  }
  if (tier === "medium") {
    return "border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300";
  }
  return "border-zinc-200/80 bg-zinc-100/90 text-zinc-700 dark:border-zinc-700/60 dark:bg-zinc-800/70 dark:text-zinc-300";
}

function formatCompactOpenings(openingsCount: string): string {
  const cleaned = openingsCount.trim();
  if (!cleaned) return "1 opening";
  if (cleaned === "1") return "1 opening";
  if (cleaned.toLowerCase() === "bulk") return "Bulk hiring";
  if (/^\d+$/.test(cleaned)) return `${cleaned} openings`;
  return cleaned;
}

function parseOpeningsNumeric(openingsCount: string): number {
  const cleaned = openingsCount.trim().toLowerCase();
  if (cleaned === "bulk") return 9999;
  const parsed = parseInt(cleaned, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function getRequisitionSubmittedMs(requisition: RecruiterRequest): number {
  if (requisition.createdAt) {
    const parsed = Date.parse(requisition.createdAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (requisition.submittedDate && requisition.submittedDate !== "—") {
    const parsed = Date.parse(requisition.submittedDate);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return 0;
}

function formatSubmittedTableDate(requisition: RecruiterRequest): string {
  const raw = requisition.createdAt || requisition.submittedDate;
  if (!raw || raw === "—") return "—";
  const alreadyFormatted = /^(\d{1,2})\s([A-Za-z]{3}),?\s(\d{4})$/.exec(
    raw.trim()
  );
  if (alreadyFormatted) {
    return `${alreadyFormatted[1]} ${alreadyFormatted[2]}, ${alreadyFormatted[3]}`;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return requisition.submittedDate || "—";
  const day = parsed.getUTCDate();
  const month = MONTHS_SHORT[parsed.getUTCMonth()];
  const year = parsed.getUTCFullYear();
  return `${day} ${month}, ${year}`;
}

function escapeCsvCell(value: string): string {
  const trimmed = value ?? "";
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  if (/[",\r\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

function buildPaginationItems(
  currentPage: number,
  totalPages: number
): Array<number | "ellipsis"> {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const items: Array<number | "ellipsis"> = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) items.push("ellipsis");
  for (let p = windowStart; p <= windowEnd; p += 1) {
    items.push(p);
  }
  if (windowEnd < totalPages - 1) items.push("ellipsis");
  items.push(totalPages);
  return items;
}

function SortChevrons({
  column,
  activeKey,
  direction,
}: {
  column: SortKey;
  activeKey: SortKey;
  direction: SortDirection;
}) {
  const isActive = activeKey === column;
  return (
    <span className="inline-flex flex-col leading-none -space-y-[3px] shrink-0">
      <ChevronUp
        className={`w-[11px] h-[11px] transition-colors ${
          isActive && direction === "asc"
            ? "text-[#4B4AEF] dark:text-indigo-400"
            : "text-zinc-300 dark:text-zinc-600 group-hover:text-zinc-400 dark:group-hover:text-zinc-500"
        }`}
      />
      <ChevronDown
        className={`w-[11px] h-[11px] transition-colors ${
          isActive && direction === "desc"
            ? "text-[#4B4AEF] dark:text-indigo-400"
            : "text-zinc-300 dark:text-zinc-600 group-hover:text-zinc-400 dark:group-hover:text-zinc-500"
        }`}
      />
    </span>
  );
}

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
  const [industryFilter, setIndustryFilter] = useState<string>("All");
  const [urgencyFilter, setUrgencyFilter] = useState<string>("All");
  const [filterOpen, setFilterOpen] = useState(false);

  const [sortKey, setSortKey] = useState<SortKey>("submitted");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedRequisitionId, setSelectedRequisitionId] = useState<
    string | null
  >(null);
  const [menuAnchor, setMenuAnchor] = useState<RequisitionMenuAnchor | null>(
    null
  );
  const [copiedRequisitionId, setCopiedRequisitionId] = useState<string | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [requisitionPendingDelete, setRequisitionPendingDelete] =
    useState<RecruiterRequest | null>(null);

  const filterPopoverRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const menuCloseTimerRef = useRef<number | null>(null);

  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  useEffect(() => {
    setRecruiters(initialRequisitions);
  }, [initialRequisitions]);

  useEffect(() => {
    setSearchQuery(urlQuery);
    setCurrentPage(1);
  }, [urlQuery]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (menuCloseTimerRef.current) {
        window.clearTimeout(menuCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!filterOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        filterPopoverRef.current &&
        !filterPopoverRef.current.contains(e.target as Node)
      ) {
        setFilterOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFilterOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [filterOpen]);

  const {
    handleUpdateRecruiterStatus,
    handleSaveRecruiterNotes,
    handleDeleteRecruiter,
  } = useRecruiterMutations(recruiters, setRecruiters);

  const statusCounts = useMemo<Record<StatusFilter, number>>(() => {
    const counts: Record<StatusFilter, number> = {
      All: recruiters.length,
      New: 0,
      Contacted: 0,
      Sourcing: 0,
      "Shortlist Sent": 0,
      Closed: 0,
    };
    for (const r of recruiters) {
      counts[r.status] += 1;
    }
    return counts;
  }, [recruiters]);

  const industryOptions = useMemo<string[]>(() => {
    const seen = new Set<string>();
    for (const r of recruiters) {
      const value = r.industry.trim();
      if (value) seen.add(value);
    }
    return Array.from(seen).sort((a, b) => a.localeCompare(b));
  }, [recruiters]);

  const urgencyOptions = useMemo<string[]>(() => {
    const seen = new Set<string>();
    for (const r of recruiters) {
      const value = r.hiringTimeline.trim();
      if (value) seen.add(value);
    }
    return Array.from(seen).sort((a, b) => {
      const rankDiff = classifyUrgency(a).rank - classifyUrgency(b).rank;
      return rankDiff !== 0 ? rankDiff : a.localeCompare(b);
    });
  }, [recruiters]);

  const filteredRequisitions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recruiters.filter((req) => {
      if (statusFilter !== "All" && req.status !== statusFilter) return false;
      if (industryFilter !== "All" && req.industry.trim() !== industryFilter) {
        return false;
      }
      if (
        urgencyFilter !== "All" &&
        req.hiringTimeline.trim() !== urgencyFilter
      ) {
        return false;
      }
      if (!q) return true;

      return (
        req.companyName.toLowerCase().includes(q) ||
        req.contactPerson.toLowerCase().includes(q) ||
        req.businessEmail.toLowerCase().includes(q) ||
        req.jobTitle.toLowerCase().includes(q) ||
        req.industry.toLowerCase().includes(q) ||
        req.location.toLowerCase().includes(q) ||
        req.hiringTimeline.toLowerCase().includes(q) ||
        req.mandatorySkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [recruiters, searchQuery, statusFilter, industryFilter, urgencyFilter]);

  const sortedRequisitions = useMemo(() => {
    const items = [...filteredRequisitions];
    items.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "company") {
        cmp = a.companyName.localeCompare(b.companyName, undefined, {
          sensitivity: "base",
        });
      } else if (sortKey === "role") {
        cmp = a.jobTitle.localeCompare(b.jobTitle, undefined, {
          sensitivity: "base",
        });
        if (cmp === 0) {
          cmp =
            parseOpeningsNumeric(a.openingsCount) -
            parseOpeningsNumeric(b.openingsCount);
        }
      } else if (sortKey === "industry") {
        cmp = a.industry.localeCompare(b.industry, undefined, {
          sensitivity: "base",
        });
        if (cmp === 0) {
          cmp = a.location.localeCompare(b.location, undefined, {
            sensitivity: "base",
          });
        }
      } else if (sortKey === "urgency") {
        const rankDiff =
          classifyUrgency(a.hiringTimeline).rank -
          classifyUrgency(b.hiringTimeline).rank;
        cmp =
          rankDiff !== 0
            ? rankDiff
            : a.hiringTimeline.localeCompare(b.hiringTimeline, undefined, {
                sensitivity: "base",
              });
      } else if (sortKey === "status") {
        cmp = STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status];
      } else {
        cmp = getRequisitionSubmittedMs(a) - getRequisitionSubmittedMs(b);
      }

      if (cmp === 0) {
        cmp = getRequisitionSubmittedMs(b) - getRequisitionSubmittedMs(a);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return items;
  }, [filteredRequisitions, sortKey, sortDir]);

  const totalCount = sortedRequisitions.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const endIdx = Math.min(startIdx + PAGE_SIZE, totalCount);

  const pagedRequisitions = useMemo(
    () => sortedRequisitions.slice(startIdx, endIdx),
    [sortedRequisitions, startIdx, endIdx]
  );

  const paginationItems = useMemo(
    () => buildPaginationItems(safePage, totalPages),
    [safePage, totalPages]
  );

  const activeRequisition = useMemo(
    () => recruiters.find((r) => r.id === selectedRequisitionId) ?? null,
    [recruiters, selectedRequisitionId]
  );

  const activePopoverFilterCount =
    (industryFilter !== "All" ? 1 : 0) + (urgencyFilter !== "All" ? 1 : 0);

  const handleSort = (key: SortKey) => {
    setCurrentPage(1);
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "submitted" ? "desc" : "asc");
    }
  };

  const resetPopoverFilters = () => {
    setIndustryFilter("All");
    setUrgencyFilter("All");
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    resetPopoverFilters();
    setFilterOpen(false);
  };

  const handleExportCsv = () => {
    if (sortedRequisitions.length === 0) return;

    const headers = [
      "Company Name",
      "Contact Person",
      "Business Email",
      "Phone",
      "Job Title",
      "Openings",
      "Industry",
      "Location",
      "Work Mode",
      "Experience Range",
      "Budget Range",
      "Mandatory Skills",
      "Urgency / Timeline",
      "Status",
      "Submitted Date",
    ];

    const rows = sortedRequisitions.map((r) => [
      r.companyName,
      r.contactPerson,
      r.businessEmail,
      r.phone,
      r.jobTitle,
      formatCompactOpenings(r.openingsCount),
      r.industry,
      r.location,
      r.workMode,
      r.experienceRange,
      r.budgetRange ?? "",
      r.mandatorySkills.join("; "),
      r.hiringTimeline,
      r.status,
      formatSubmittedTableDate(r),
    ]);

    const csv = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((row) =>
        row.map((cell) => escapeCsvCell(String(cell ?? ""))).join(",")
      ),
    ].join("\r\n");

    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `virtus-requisitions-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyEmail = async (requisition: RecruiterRequest) => {
    try {
      await navigator.clipboard.writeText(requisition.businessEmail);
      setCopiedRequisitionId(requisition.id);
      setToastMessage(`Copied ${requisition.businessEmail}`);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (menuCloseTimerRef.current) {
        window.clearTimeout(menuCloseTimerRef.current);
      }
      menuCloseTimerRef.current = window.setTimeout(() => {
        setMenuAnchor(null);
      }, 450);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedRequisitionId(null);
        setToastMessage(null);
      }, 2200);
    } catch {
      setActionError("Could not copy contact email to clipboard.");
      setMenuAnchor(null);
    }
  };

  const handleQuickStatusChange = async (
    id: string,
    status: RecruiterRequestStatus
  ) => {
    setActionError(null);
    const result = await handleUpdateRecruiterStatus(id, status);
    if (!result.success) {
      setActionError(result.error ?? "Failed to update requisition status.");
    }
  };

  const handleConfirmDelete = async (id: string) => {
    const result = await handleDeleteRecruiter(id);
    if (result.success && selectedRequisitionId === id) {
      setSelectedRequisitionId(null);
    }
    return result;
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h1 className="font-heading text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-zinc-950 dark:text-white leading-tight">
          Requisitions
        </h1>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[12.5px] text-zinc-500 dark:text-zinc-400"
        >
          <Link
            href="/admin"
            className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
          >
            Portal
          </Link>
          <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">
            &rsaquo;
          </span>
          <span className="font-medium text-zinc-700 dark:text-zinc-200">
            Requisitions
          </span>
        </nav>
      </div>

      {/* Quick Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter requisitions by status"
        className="flex flex-wrap items-center gap-1.5"
      >
        {STATUS_TABS.map((tab) => {
          const isActive = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setStatusFilter(tab.value);
                setCurrentPage(1);
              }}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] font-medium border transition-colors ${
                isActive
                  ? "border-[#5B5BF0] bg-[#5B5BF0] text-white dark:border-indigo-500 dark:bg-indigo-600 dark:text-white shadow-xs"
                  : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 hover:text-zinc-950 dark:hover:text-white"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[11px] font-semibold tabular-nums leading-none ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                }`}
              >
                {statusCounts[tab.value]}
              </span>
            </button>
          );
        })}
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 dark:border-rose-500/30 bg-red-50 dark:bg-rose-500/10 px-4 py-2.5 text-[12.5px] text-red-700 dark:text-rose-300"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className="p-1 rounded-md hover:bg-red-100 dark:hover:bg-rose-500/20"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Table Card */}
      <section className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800/80 dark:bg-[#141417]">
        {/* Top Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-zinc-200/80 dark:border-zinc-800/60">
          {/* Left: Search */}
          <div className="relative w-full sm:max-w-[310px]">
            <Search className="w-[15px] h-[15px] text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search company, contact, role, industry..."
              aria-label="Search requisitions"
              className="w-full h-9 pl-9 pr-8 rounded-lg border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-[#1A1A20] text-[13px] text-zinc-950 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-[#1E1E25] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                aria-label="Clear search"
                className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 absolute right-2 top-1/2 -translate-y-1/2"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right: Filter Popover + Indigo Export CSV */}
          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <div ref={filterPopoverRef} className="relative">
              <button
                type="button"
                onClick={() => setFilterOpen((prev) => !prev)}
                aria-expanded={filterOpen}
                className={`h-9 px-3.5 rounded-lg border text-[12.5px] font-medium inline-flex items-center gap-2 transition-colors ${
                  activePopoverFilterCount > 0 || filterOpen
                    ? "border-indigo-300 dark:border-indigo-500/40 bg-indigo-50/70 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300"
                    : "border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-[#1C1C22] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                <SlidersHorizontal className="w-[14px] h-[14px]" />
                <span>Filter</span>
                {activePopoverFilterCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#5B5BF0] text-white text-[10.5px] font-semibold leading-none tabular-nums">
                    {activePopoverFilterCount}
                  </span>
                )}
              </button>

              {filterOpen && (
                <div className="absolute right-0 mt-2 z-30 w-72 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#18181B] p-4 shadow-xl">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[12.5px] font-semibold text-zinc-950 dark:text-white">
                      Filter Requisitions
                    </span>
                    {activePopoverFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={resetPopoverFilters}
                        className="text-[11.5px] font-medium text-[#4B4AEF] dark:text-indigo-400 hover:underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {(
                      [
                        {
                          id: "filter-req-industry",
                          label: "Industry",
                          value: industryFilter,
                          allLabel: "All Industries",
                          options: industryOptions,
                          onChange: setIndustryFilter,
                        },
                        {
                          id: "filter-req-urgency",
                          label: "Urgency / Timeline",
                          value: urgencyFilter,
                          allLabel: "All Urgencies",
                          options: urgencyOptions,
                          onChange: setUrgencyFilter,
                        },
                      ] as const
                    ).map((field) => (
                      <div key={field.id}>
                        <label
                          htmlFor={field.id}
                          className="block text-[11.5px] font-medium text-zinc-500 dark:text-zinc-400 mb-1"
                        >
                          {field.label}
                        </label>
                        <select
                          id={field.id}
                          value={field.value}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-[12.5px] text-zinc-950 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
                        >
                          <option value="All">{field.allLabel}</option>
                          {field.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={sortedRequisitions.length === 0}
              className="h-9 px-3.5 rounded-lg bg-[#5B5BF0] hover:bg-[#4B4AEF] dark:bg-indigo-600 dark:hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-[12.5px] font-medium text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-[14px] h-[14px]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Table Body / Empty States */}
        {recruiters.length === 0 ? (
          <div className="p-6">
            <AdminEmptyState
              icon={Briefcase}
              title="No recruiter requisitions yet"
            />
          </div>
        ) : sortedRequisitions.length === 0 ? (
          <div className="p-6">
            <AdminEmptyState
              icon={Briefcase}
              title="No matching requisitions"
              subtitle="Try clearing your search term or switching the active filters."
              action={
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[13px] font-medium hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors"
                >
                  Reset filters
                </button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200/80 dark:border-zinc-800/60 text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                    <th className="py-3.5 pl-6 pr-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort("company")}
                        className="inline-flex items-center gap-1.5 group hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        <span>Company &amp; Contact</span>
                        <SortChevrons
                          column="company"
                          activeKey={sortKey}
                          direction={sortDir}
                        />
                      </button>
                    </th>

                    <th className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort("role")}
                        className="inline-flex items-center gap-1.5 group hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        <span>Role &amp; Openings</span>
                        <SortChevrons
                          column="role"
                          activeKey={sortKey}
                          direction={sortDir}
                        />
                      </button>
                    </th>

                    <th className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort("industry")}
                        className="inline-flex items-center gap-1.5 group hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        <span>Industry &amp; Location</span>
                        <SortChevrons
                          column="industry"
                          activeKey={sortKey}
                          direction={sortDir}
                        />
                      </button>
                    </th>

                    <th className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort("urgency")}
                        className="inline-flex items-center gap-1.5 group hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        <span>Urgency</span>
                        <SortChevrons
                          column="urgency"
                          activeKey={sortKey}
                          direction={sortDir}
                        />
                      </button>
                    </th>

                    <th className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort("status")}
                        className="inline-flex items-center gap-1.5 group hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        <span>Status</span>
                        <SortChevrons
                          column="status"
                          activeKey={sortKey}
                          direction={sortDir}
                        />
                      </button>
                    </th>

                    <th className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort("submitted")}
                        className="inline-flex items-center gap-1.5 group hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        <span>Submitted</span>
                        <SortChevrons
                          column="submitted"
                          activeKey={sortKey}
                          direction={sortDir}
                        />
                      </button>
                    </th>

                    <th className="py-3.5 pl-3 pr-6 text-center whitespace-nowrap">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/60">
                  {pagedRequisitions.map((req) => (
                    <tr
                      key={req.id}
                      onClick={() => {
                        setMenuAnchor(null);
                        setSelectedRequisitionId(req.id);
                      }}
                      className="hover:bg-zinc-50/80 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                    >
                      {/* 1. Company & Contact */}
                      <td className="py-3.5 pl-6 pr-3">
                        <div className="flex items-center gap-3 min-w-0 max-w-[230px]">
                          <span className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[11.5px] font-semibold flex items-center justify-center shrink-0">
                            {getInitials(req.companyName)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-zinc-950 dark:text-white truncate">
                              {req.companyName}
                            </p>
                            <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 truncate">
                              {req.contactPerson || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* 2. Role & Openings */}
                      <td className="py-3.5 px-3">
                        <div className="flex flex-wrap items-center gap-1.5 max-w-[250px]">
                          <span className="text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200 truncate max-w-[165px]">
                            {req.jobTitle || "—"}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[11px] font-medium whitespace-nowrap shrink-0 tabular-nums">
                            {formatCompactOpenings(req.openingsCount)}
                          </span>
                        </div>
                      </td>

                      {/* 3. Industry & Location */}
                      <td className="py-3.5 px-3">
                        <div className="min-w-0 max-w-[200px]">
                          <p className="text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200 truncate">
                            {req.industry || "—"}
                          </p>
                          <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 truncate">
                            {req.location || "—"}
                          </p>
                        </div>
                      </td>

                      {/* 4. Urgency */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11.5px] font-medium border ${getUrgencyBadgeClass(
                            req.hiringTimeline
                          )}`}
                        >
                          {req.hiringTimeline || "—"}
                        </span>
                      </td>

                      {/* 5. Status */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <RecruiterStatusBadge status={req.status} />
                      </td>

                      {/* 6. Submitted */}
                      <td className="py-3.5 px-3 whitespace-nowrap text-[12.5px] text-zinc-600 dark:text-zinc-300 tabular-nums">
                        {formatSubmittedTableDate(req)}
                      </td>

                      {/* 7. Action */}
                      <td className="py-3.5 pl-3 pr-6 text-center whitespace-nowrap">
                        <button
                          type="button"
                          data-requisition-menu-trigger="true"
                          aria-label={`Actions for ${req.companyName}`}
                          aria-expanded={
                            menuAnchor?.requisition.id === req.id
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            if (menuAnchor?.requisition.id === req.id) {
                              setMenuAnchor(null);
                              return;
                            }
                            const rect =
                              e.currentTarget.getBoundingClientRect();
                            setMenuAnchor({
                              requisition: req,
                              rect: {
                                top: rect.top,
                                bottom: rect.bottom,
                                right: rect.right,
                              },
                            });
                          }}
                          className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors ${
                            menuAnchor?.requisition.id === req.id
                              ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-white"
                              : "text-zinc-400 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white"
                          }`}
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Pagination Footer */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-t border-zinc-200/80 dark:border-zinc-800/60">
              <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                Showing {startIdx + 1}&ndash;{endIdx} of {totalCount}
              </p>

              <div className="flex items-center gap-1 self-end sm:self-auto">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage(safePage - 1)}
                  aria-label="Previous page"
                  className="w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1C1C22] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {paginationItems.map((item, idx) =>
                  item === "ellipsis" ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="w-8 h-8 inline-flex items-center justify-center text-[12px] text-zinc-400 dark:text-zinc-500"
                    >
                      &hellip;
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCurrentPage(item)}
                      aria-current={safePage === item ? "page" : undefined}
                      className={`w-8 h-8 rounded-lg text-[12.5px] font-medium tabular-nums inline-flex items-center justify-center transition-colors ${
                        safePage === item
                          ? "bg-zinc-900 text-white dark:bg-zinc-800 dark:text-white border border-zinc-900 dark:border-zinc-700/80"
                          : "border border-transparent text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.05] hover:text-zinc-900 dark:hover:text-zinc-100"
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage(safePage + 1)}
                  aria-label="Next page"
                  className="w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1C1C22] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#18181B] px-3.5 py-2 text-[12.5px] font-medium text-zinc-800 dark:text-zinc-100 shadow-lg"
        >
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <RequisitionRowActionMenu
        anchor={menuAnchor}
        copiedRequisitionId={copiedRequisitionId}
        onClose={() => setMenuAnchor(null)}
        onViewDetails={(req) => setSelectedRequisitionId(req.id)}
        onCopyEmail={(req) => void handleCopyEmail(req)}
        onChangeStatus={(id, status) =>
          void handleQuickStatusChange(id, status)
        }
        onRequestDelete={(req) => setRequisitionPendingDelete(req)}
      />

      <RequisitionDeleteModal
        requisition={requisitionPendingDelete}
        onCancel={() => setRequisitionPendingDelete(null)}
        onConfirmDelete={handleConfirmDelete}
      />

      <RequisitionDetailDrawer
        requisition={activeRequisition}
        onClose={() => setSelectedRequisitionId(null)}
        onUpdateStatus={handleUpdateRecruiterStatus}
        onSaveNotes={handleSaveRecruiterNotes}
      />
    </div>
  );
}
