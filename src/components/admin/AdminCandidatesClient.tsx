"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import AdminEmptyState from "@/components/admin/AdminEmptyState";
import CandidateDeleteModal from "@/components/admin/CandidateDeleteModal";
import CandidateDetailDrawer from "@/components/admin/CandidateDetailDrawer";
import CandidateRowActionMenu, {
  type RowActionMenuAnchor,
} from "@/components/admin/CandidateRowActionMenu";
import { CandidateStatusBadge } from "@/components/admin/StatusBadge";
import {
  CANDIDATE_AVAILABILITIES,
  CANDIDATE_STATUSES,
  formatCandidateLocation,
  getInitials,
} from "@/components/admin/adminStyles";
import { useCandidateMutations } from "@/components/admin/usePortalMutations";
import {
  INDIA_STATE_NAMES,
  resolveCandidateStateId,
} from "@/lib/admin/indiaStateMapper";
import type { Candidate, CandidateStatus } from "@/types/admin";

type StatusFilter = "All" | CandidateStatus;
type SortKey = "name" | "role" | "availability" | "status" | "applied";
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

const STATUS_SORT_ORDER: Record<CandidateStatus, number> = {
  New: 0,
  Reviewing: 1,
  Shortlisted: 2,
  Interviewing: 3,
  Placed: 4,
  Rejected: 5,
};

const AVAILABILITY_SORT_ORDER: Record<string, number> = {
  Immediate: 0,
  "15 Days Notice": 1,
  "30 Days Notice": 2,
  "60 Days Notice": 3,
  "90 Days Notice": 4,
  "Available After Graduation": 5,
};

const STATUS_TABS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: "All", label: "All" },
  ...CANDIDATE_STATUSES.map((status) => ({ value: status, label: status })),
];

function getCandidateStateLabel(candidate: Candidate): string {
  const stateId = resolveCandidateStateId(candidate);
  if (stateId && INDIA_STATE_NAMES[stateId]) {
    return INDIA_STATE_NAMES[stateId];
  }
  return candidate.currentState?.trim() ?? "";
}

function getCandidateAppliedMs(candidate: Candidate): number {
  if (candidate.createdAt) {
    const parsed = Date.parse(candidate.createdAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (candidate.appliedDate && candidate.appliedDate !== "—") {
    const parsed = Date.parse(candidate.appliedDate);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return 0;
}

function formatAppliedTableDate(candidate: Candidate): string {
  const raw = candidate.createdAt || candidate.appliedDate;
  if (!raw || raw === "—") return "—";
  const alreadyFormatted = /^(\d{1,2})\s([A-Za-z]{3}),?\s(\d{4})$/.exec(
    raw.trim()
  );
  if (alreadyFormatted) {
    return `${alreadyFormatted[1]} ${alreadyFormatted[2]}, ${alreadyFormatted[3]}`;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return candidate.appliedDate || "—";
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

interface AdminCandidatesClientProps {
  initialCandidates: Candidate[];
}

export default function AdminCandidatesClient({
  initialCandidates,
}: AdminCandidatesClientProps) {
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("All");
  const [stateFilter, setStateFilter] = useState<string>("All");
  const [experienceFilter, setExperienceFilter] = useState<string>("All");
  const [industryFilter, setIndustryFilter] = useState<string>("All");
  const [filterOpen, setFilterOpen] = useState(false);

  const [sortKey, setSortKey] = useState<SortKey>("applied");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );
  const [menuAnchor, setMenuAnchor] = useState<RowActionMenuAnchor | null>(
    null
  );
  const [copiedCandidateId, setCopiedCandidateId] = useState<string | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [candidatePendingDelete, setCandidatePendingDelete] =
    useState<Candidate | null>(null);

  const filterPopoverRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const menuCloseTimerRef = useRef<number | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const urlCandidateId = searchParams.get("candidateId");
  const handledUrlCandidateRef = useRef<string | null>(null);

  useEffect(() => {
    setCandidates(initialCandidates);
  }, [initialCandidates]);

  useEffect(() => {
    setSearchQuery(urlQuery);
    setCurrentPage(1);
  }, [urlQuery]);

  useEffect(() => {
    if (!urlCandidateId) {
      handledUrlCandidateRef.current = null;
      return;
    }
    if (handledUrlCandidateRef.current === urlCandidateId) return;
    if (candidates.some((c) => c.id === urlCandidateId)) {
      handledUrlCandidateRef.current = urlCandidateId;
      setSelectedCandidateId(urlCandidateId);
    }
  }, [urlCandidateId, candidates]);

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
    handleUpdateCandidateStatus,
    handleSaveCandidateNotes,
    handleDeleteCandidate,
  } = useCandidateMutations(candidates, setCandidates);

  const statusCounts = useMemo<Record<StatusFilter, number>>(() => {
    const counts: Record<StatusFilter, number> = {
      All: candidates.length,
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
    return counts;
  }, [candidates]);

  const availabilityOptions = useMemo<string[]>(() => {
    const seen = new Set<string>(CANDIDATE_AVAILABILITIES);
    for (const c of candidates) {
      const value = c.availability.trim();
      if (value) seen.add(value);
    }
    return Array.from(seen);
  }, [candidates]);

  const stateOptions = useMemo<string[]>(() => {
    const states = new Set<string>();
    for (const c of candidates) {
      const stateLabel = getCandidateStateLabel(c);
      if (stateLabel) states.add(stateLabel);
    }
    return Array.from(states).sort((a, b) => a.localeCompare(b));
  }, [candidates]);

  const experienceOptions = useMemo<string[]>(() => {
    const levels = new Set<string>();
    for (const c of candidates) {
      const value = c.totalExperience.trim();
      if (value) levels.add(value);
    }
    return Array.from(levels).sort((a, b) => {
      if (a.toLowerCase() === "fresher" && b.toLowerCase() !== "fresher") return -1;
      if (b.toLowerCase() === "fresher" && a.toLowerCase() !== "fresher") return 1;
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
    });
  }, [candidates]);

  const industryOptions = useMemo<string[]>(() => {
    const industries = new Set<string>();
    for (const c of candidates) {
      const value = c.preferredIndustry.trim();
      if (value) industries.add(value);
    }
    return Array.from(industries).sort((a, b) => a.localeCompare(b));
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return candidates.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (
        availabilityFilter !== "All" &&
        c.availability.trim() !== availabilityFilter
      ) {
        return false;
      }
      if (stateFilter !== "All" && getCandidateStateLabel(c) !== stateFilter) {
        return false;
      }
      if (
        experienceFilter !== "All" &&
        c.totalExperience.trim() !== experienceFilter
      ) {
        return false;
      }
      if (
        industryFilter !== "All" &&
        c.preferredIndustry.trim() !== industryFilter
      ) {
        return false;
      }
      if (!q) return true;

      return (
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.currentJobTitle.toLowerCase().includes(q) ||
        formatCandidateLocation(c).toLowerCase().includes(q) ||
        c.currentCityState.toLowerCase().includes(q) ||
        getCandidateStateLabel(c).toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.preferredIndustry.toLowerCase().includes(q) ||
        c.keySkills.some((skill) => skill.toLowerCase().includes(q))
      );
    });
  }, [
    candidates,
    searchQuery,
    statusFilter,
    availabilityFilter,
    stateFilter,
    experienceFilter,
    industryFilter,
  ]);

  const sortedCandidates = useMemo(() => {
    const items = [...filteredCandidates];
    items.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") {
        cmp = a.fullName.localeCompare(b.fullName, undefined, {
          sensitivity: "base",
        });
      } else if (sortKey === "role") {
        cmp = a.currentJobTitle.localeCompare(b.currentJobTitle, undefined, {
          sensitivity: "base",
        });
        if (cmp === 0) {
          cmp = a.totalExperience.localeCompare(b.totalExperience, undefined, {
            numeric: true,
            sensitivity: "base",
          });
        }
      } else if (sortKey === "availability") {
        const rankA = AVAILABILITY_SORT_ORDER[a.availability] ?? 99;
        const rankB = AVAILABILITY_SORT_ORDER[b.availability] ?? 99;
        cmp = rankA !== rankB ? rankA - rankB : a.availability.localeCompare(b.availability);
      } else if (sortKey === "status") {
        cmp = STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status];
      } else {
        cmp = getCandidateAppliedMs(a) - getCandidateAppliedMs(b);
      }

      if (cmp === 0) {
        cmp = getCandidateAppliedMs(b) - getCandidateAppliedMs(a);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return items;
  }, [filteredCandidates, sortKey, sortDir]);

  const totalCount = sortedCandidates.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const endIdx = Math.min(startIdx + PAGE_SIZE, totalCount);

  const pagedCandidates = useMemo(
    () => sortedCandidates.slice(startIdx, endIdx),
    [sortedCandidates, startIdx, endIdx]
  );

  const paginationItems = useMemo(
    () => buildPaginationItems(safePage, totalPages),
    [safePage, totalPages]
  );

  const activeCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId]
  );

  const activePopoverFilterCount =
    (availabilityFilter !== "All" ? 1 : 0) +
    (stateFilter !== "All" ? 1 : 0) +
    (experienceFilter !== "All" ? 1 : 0) +
    (industryFilter !== "All" ? 1 : 0);

  const handleSort = (key: SortKey) => {
    setCurrentPage(1);
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "applied" ? "desc" : "asc");
    }
  };

  const resetPopoverFilters = () => {
    setAvailabilityFilter("All");
    setStateFilter("All");
    setExperienceFilter("All");
    setIndustryFilter("All");
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    resetPopoverFilters();
    setFilterOpen(false);
  };

  const handleExportCsv = () => {
    if (sortedCandidates.length === 0) return;

    const headers = [
      "Full Name",
      "Email",
      "Phone",
      "Location",
      "State",
      "Current Role",
      "Experience",
      "Industry",
      "Preferred Industry",
      "Key Skills",
      "Availability",
      "Status",
      "Applied Date",
    ];

    const rows = sortedCandidates.map((c) => [
      c.fullName,
      c.email,
      c.phone,
      formatCandidateLocation(c),
      getCandidateStateLabel(c),
      c.currentJobTitle,
      c.totalExperience,
      c.industry,
      c.preferredIndustry,
      c.keySkills.join("; "),
      c.availability,
      c.status,
      formatAppliedTableDate(c),
    ]);

    const csv = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((r) =>
        r.map((cell) => escapeCsvCell(String(cell ?? ""))).join(",")
      ),
    ].join("\r\n");

    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `virtus-candidates-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyEmail = async (candidate: Candidate) => {
    try {
      await navigator.clipboard.writeText(candidate.email);
      setCopiedCandidateId(candidate.id);
      setToastMessage(`Copied ${candidate.email}`);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (menuCloseTimerRef.current) {
        window.clearTimeout(menuCloseTimerRef.current);
      }
      menuCloseTimerRef.current = window.setTimeout(() => {
        setMenuAnchor(null);
      }, 450);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedCandidateId(null);
        setToastMessage(null);
      }, 2200);
    } catch {
      setActionError("Could not copy email to clipboard.");
      setMenuAnchor(null);
    }
  };

  const handleQuickStatusChange = async (
    id: string,
    status: CandidateStatus
  ) => {
    setActionError(null);
    const result = await handleUpdateCandidateStatus(id, status);
    if (!result.success) {
      setActionError(result.error ?? "Failed to update candidate status.");
    }
  };

  const handleConfirmDelete = async (id: string) => {
    const result = await handleDeleteCandidate(id);
    if (result.success && selectedCandidateId === id) {
      setSelectedCandidateId(null);
    }
    return result;
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h1 className="font-heading text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-zinc-950 dark:text-white leading-tight">
          Candidates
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
            Candidates
          </span>
        </nav>
      </div>

      {/* Quick Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter candidates by status"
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
          <div className="relative w-full sm:max-w-[290px]">
            <Search className="w-[15px] h-[15px] text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, role, city, skill..."
              aria-label="Search candidates"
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
                      Filter Candidates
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
                          id: "filter-availability",
                          label: "Availability",
                          value: availabilityFilter,
                          allLabel: "All Availabilities",
                          options: availabilityOptions,
                          onChange: setAvailabilityFilter,
                        },
                        {
                          id: "filter-state",
                          label: "State",
                          value: stateFilter,
                          allLabel: "All States",
                          options: stateOptions,
                          onChange: setStateFilter,
                        },
                        {
                          id: "filter-experience",
                          label: "Experience Level",
                          value: experienceFilter,
                          allLabel: "All Experience Levels",
                          options: experienceOptions,
                          onChange: setExperienceFilter,
                        },
                        {
                          id: "filter-industry",
                          label: "Preferred Industry",
                          value: industryFilter,
                          allLabel: "All Industries",
                          options: industryOptions,
                          onChange: setIndustryFilter,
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
              disabled={sortedCandidates.length === 0}
              className="h-9 px-3.5 rounded-lg bg-[#5B5BF0] hover:bg-[#4B4AEF] dark:bg-indigo-600 dark:hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-[12.5px] font-medium text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-[14px] h-[14px]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Table Body / Empty States */}
        {candidates.length === 0 ? (
          <div className="p-6">
            <AdminEmptyState
              icon={Users}
              title="No candidate registrations yet"
            />
          </div>
        ) : sortedCandidates.length === 0 ? (
          <div className="p-6">
            <AdminEmptyState
              icon={Users}
              title="No matching candidates"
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
            <div className="overflow-x-auto subtle-scroll">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200/80 dark:border-zinc-800/60 text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                    <th className="py-3.5 pl-4 pr-2.5 min-[1400px]:px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort("name")}
                        className="inline-flex items-center gap-1.5 group hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        <span>Candidate</span>
                        <SortChevrons
                          column="name"
                          activeKey={sortKey}
                          direction={sortDir}
                        />
                      </button>
                    </th>

                    <th className="py-3.5 px-2.5 min-[1400px]:px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort("role")}
                        className="inline-flex items-center gap-1.5 group hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        <span>Role &amp; Exp</span>
                        <SortChevrons
                          column="role"
                          activeKey={sortKey}
                          direction={sortDir}
                        />
                      </button>
                    </th>

                    <th className="py-3.5 px-2.5 min-[1400px]:px-4 whitespace-nowrap">Skills</th>

                    <th className="py-3.5 px-2.5 min-[1400px]:px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort("availability")}
                        className="inline-flex items-center gap-1.5 group hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        <span>Availability</span>
                        <SortChevrons
                          column="availability"
                          activeKey={sortKey}
                          direction={sortDir}
                        />
                      </button>
                    </th>

                    <th className="py-3.5 px-2.5 min-[1400px]:px-4 whitespace-nowrap">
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

                    <th className="py-3.5 px-2.5 min-[1400px]:px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort("applied")}
                        className="inline-flex items-center gap-1.5 group hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        <span>Applied</span>
                        <SortChevrons
                          column="applied"
                          activeKey={sortKey}
                          direction={sortDir}
                        />
                      </button>
                    </th>

                    <th className="py-3.5 pl-2.5 pr-4 min-[1400px]:px-4 text-center whitespace-nowrap">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/60">
                  {pagedCandidates.map((cand) => {
                    const visibleSkills =
                      cand.keySkills.length > 2
                        ? cand.keySkills.slice(0, 2)
                        : cand.keySkills;
                    const extraSkillsCount =
                      cand.keySkills.length > 2 ? cand.keySkills.length - 2 : 0;
                    const isImmediate =
                      cand.availability.trim().toLowerCase() === "immediate";

                    return (
                      <tr
                        key={cand.id}
                        onClick={() => {
                          setMenuAnchor(null);
                          setSelectedCandidateId(cand.id);
                        }}
                        className="hover:bg-zinc-50/80 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                      >
                        {/* 1. Candidate */}
                        <td className="py-3.5 pl-4 pr-2.5 min-[1400px]:px-4">
                          <div className="flex items-center gap-2.5 min-w-0 max-w-[150px] min-[1400px]:max-w-[185px]">
                            <span className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[11.5px] font-semibold flex items-center justify-center shrink-0">
                              {getInitials(cand.fullName)}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold text-zinc-950 dark:text-white truncate">
                                {cand.fullName}
                              </p>
                              <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 truncate">
                                {formatCandidateLocation(cand) || "—"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* 2. Role & Exp */}
                        <td className="py-3.5 px-2.5 min-[1400px]:px-4">
                          <div className="min-w-0">
                            <p
                              title={cand.currentJobTitle || undefined}
                              className="text-[13px] font-medium text-zinc-900 dark:text-zinc-100 truncate max-w-[155px] min-[1400px]:max-w-[200px]"
                            >
                              {cand.currentJobTitle || "—"}
                            </p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                              {cand.totalExperience || "—"}
                            </p>
                          </div>
                        </td>

                        {/* 3. Skills */}
                        <td className="py-3.5 px-2.5 min-[1400px]:px-4">
                          {cand.keySkills.length === 0 ? (
                            <span className="text-[12px] text-zinc-400 dark:text-zinc-500">
                              —
                            </span>
                          ) : (
                            <div className="flex items-center gap-1 flex-nowrap max-w-[140px] min-[1400px]:max-w-[175px]">
                              {visibleSkills.map((skill) => (
                                <span
                                  key={skill}
                                  title={skill}
                                  className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800/80 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 truncate max-w-[54px] min-[1400px]:max-w-[70px]"
                                >
                                  {skill}
                                </span>
                              ))}
                              {extraSkillsCount > 0 && (
                                <span
                                  title={cand.keySkills.join(", ")}
                                  className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800/80 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 shrink-0 tabular-nums"
                                >
                                  +{extraSkillsCount}
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        {/* 4. Availability */}
                        <td className="py-3.5 px-2.5 min-[1400px]:px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11.5px] font-medium border ${
                              isImmediate
                                ? "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400"
                                : "border-zinc-200/80 bg-zinc-100/90 text-zinc-700 dark:border-zinc-700/60 dark:bg-zinc-800/70 dark:text-zinc-300"
                            }`}
                          >
                            {cand.availability || "—"}
                          </span>
                        </td>

                        {/* 5. Status */}
                        <td className="py-3.5 px-2.5 min-[1400px]:px-4 whitespace-nowrap">
                          <CandidateStatusBadge status={cand.status} />
                        </td>

                        {/* 6. Applied */}
                        <td className="py-3.5 px-2.5 min-[1400px]:px-4 whitespace-nowrap text-[12.5px] text-zinc-600 dark:text-zinc-300 tabular-nums">
                          {formatAppliedTableDate(cand)}
                        </td>

                        {/* 7. Action */}
                        <td className="py-3.5 pl-2.5 pr-4 min-[1400px]:px-4 text-center whitespace-nowrap">
                          <button
                            type="button"
                            data-candidate-menu-trigger="true"
                            aria-label={`Actions for ${cand.fullName}`}
                            aria-expanded={menuAnchor?.candidate.id === cand.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (menuAnchor?.candidate.id === cand.id) {
                                setMenuAnchor(null);
                                return;
                              }
                              const rect =
                                e.currentTarget.getBoundingClientRect();
                              setMenuAnchor({
                                candidate: cand,
                                rect: {
                                  top: rect.top,
                                  bottom: rect.bottom,
                                  right: rect.right,
                                },
                              });
                            }}
                            className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors ${
                              menuAnchor?.candidate.id === cand.id
                                ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-white"
                                : "text-zinc-400 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white"
                            }`}
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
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

      <CandidateRowActionMenu
        anchor={menuAnchor}
        copiedCandidateId={copiedCandidateId}
        onClose={() => setMenuAnchor(null)}
        onViewProfile={(cand) => setSelectedCandidateId(cand.id)}
        onCopyEmail={(cand) => void handleCopyEmail(cand)}
        onChangeStatus={(id, status) => void handleQuickStatusChange(id, status)}
        onRequestDelete={(cand) => setCandidatePendingDelete(cand)}
      />

      <CandidateDeleteModal
        candidate={candidatePendingDelete}
        onCancel={() => setCandidatePendingDelete(null)}
        onConfirmDelete={handleConfirmDelete}
      />

      <CandidateDetailDrawer
        candidate={activeCandidate}
        onClose={() => {
          setSelectedCandidateId(null);
          if (searchParams.has("candidateId")) {
            const nextParams = new URLSearchParams(searchParams.toString());
            nextParams.delete("candidateId");
            const qs = nextParams.toString();
            router.replace(qs ? `/admin/candidates?${qs}` : "/admin/candidates", {
              scroll: false,
            });
          }
        }}
        onUpdateStatus={handleUpdateCandidateStatus}
        onSaveNotes={handleSaveCandidateNotes}
      />
    </div>
  );
}
