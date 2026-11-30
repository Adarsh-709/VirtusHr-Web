"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import {
  AvailabilityDonutChart,
  CandidateIntakeChart,
  SupplyDemandChart,
  TopSkillsDonutChart,
  type AvailabilitySlice,
  type DonutSlice,
  type IntakeBucketPoint,
  type SupplyDemandPoint,
} from "@/components/admin/AdminAnalyticsCharts";
import CandidateDetailDrawer from "@/components/admin/CandidateDetailDrawer";
import { CandidateStatusBadge } from "@/components/admin/StatusBadge";
import TopStatesMapCard from "@/components/admin/TopStatesMapCard";
import {
  CANDIDATE_STATUSES,
  formatCandidateLocation,
  getInitials,
} from "@/components/admin/adminStyles";
import { useCandidateMutations } from "@/components/admin/usePortalMutations";
import type { Candidate, RecruiterRequest } from "@/types/admin";

type TimeframeKey = "7d" | "30d" | "90d" | "all";
type BreakdownTab = "pipeline" | "industries" | "skills";
type SupplyDemandMode = "industry" | "time";

const TIMEFRAME_OPTIONS: ReadonlyArray<{ key: TimeframeKey; label: string }> = [
  { key: "7d", label: "Last 7 Days" },
  { key: "30d", label: "Last 30 Days" },
  { key: "90d", label: "Last 90 Days" },
  { key: "all", label: "All Time" },
];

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

const DAY_MS = 24 * 60 * 60 * 1000;

const CANONICAL_SKILL_LABELS: Record<string, string> = {
  sql: "SQL",
  aws: "AWS",
  gcp: "GCP",
  ui: "UI",
  ux: "UX",
  "ui/ux": "UI/UX",
  hr: "HR",
  hris: "HRIS",
  sap: "SAP",
  kpi: "KPI",
  kpis: "KPIs",
  okr: "OKR",
  okrs: "OKRs",
  api: "API",
  rest: "REST",
  graphql: "GraphQL",
  html: "HTML",
  css: "CSS",
  "ci/cd": "CI/CD",
  nlp: "NLP",
  ml: "ML",
  ai: "AI",
  b2b: "B2B",
  b2c: "B2C",
  seo: "SEO",
  sem: "SEM",
  crm: "CRM",
  erp: "ERP",
  qa: "QA",
  bi: "BI",
  "power bi": "Power BI",
  etl: "ETL",
  "node.js": "Node.js",
  nodejs: "Node.js",
  "next.js": "Next.js",
  nextjs: "Next.js",
  "react.js": "React.js",
  reactjs: "React.js",
  typescript: "TypeScript",
  javascript: "JavaScript",
  postgresql: "PostgreSQL",
  mongodb: "MongoDB",
  "ms excel": "MS Excel",
  "c++": "C++",
  "c#": "C#",
};

function normalizeSkillLabel(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";
  const lower = trimmed.toLowerCase();
  if (CANONICAL_SKILL_LABELS[lower]) {
    return CANONICAL_SKILL_LABELS[lower];
  }
  return trimmed
    .split(" ")
    .map((word) => {
      const wLower = word.toLowerCase();
      if (CANONICAL_SKILL_LABELS[wLower]) return CANONICAL_SKILL_LABELS[wLower];
      return wLower.charAt(0).toUpperCase() + wLower.slice(1);
    })
    .join(" ");
}

const SKILL_RING_COLORS: ReadonlyArray<{ light: string; dark: string }> = [
  { light: "#6366F1", dark: "#818CF8" },
  { light: "#8B5CF6", dark: "#A78BFA" },
  { light: "#38BDF8", dark: "#60A5FA" },
  { light: "#A5B4FC", dark: "#6366F1" },
  { light: "#93C5FD", dark: "#38BDF8" },
];

function formatUtcDay(ms: number): string {
  const d = new Date(ms);
  return `${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

function getRecordTimestampMs(createdAt?: string): number | null {
  if (!createdAt) return null;
  const parsed = Date.parse(createdAt);
  return Number.isNaN(parsed) ? null : parsed;
}

function computeTimeWindow(
  timestamps: number[],
  timeframe: TimeframeKey,
  nowMs: number
): { startMs: number; bucketCount: number; stepDays: number } {
  const todayUtcStart = Date.UTC(
    new Date(nowMs).getUTCFullYear(),
    new Date(nowMs).getUTCMonth(),
    new Date(nowMs).getUTCDate()
  );

  let bucketCount: number;
  let stepDays: number;

  if (timeframe === "7d") {
    stepDays = 1;
    bucketCount = 7;
  } else if (timeframe === "30d") {
    stepDays = 2;
    bucketCount = 15;
  } else if (timeframe === "90d") {
    stepDays = 7;
    bucketCount = 13;
  } else {
    const earliest =
      timestamps.length > 0 ? Math.min(...timestamps) : todayUtcStart;
    const earliestDate = new Date(earliest);
    const earliestUtcStart = Date.UTC(
      earliestDate.getUTCFullYear(),
      earliestDate.getUTCMonth(),
      earliestDate.getUTCDate()
    );
    const spanDays = Math.max(
      1,
      Math.round((todayUtcStart - earliestUtcStart) / DAY_MS) + 1
    );
    if (spanDays <= 14) {
      stepDays = 1;
      bucketCount = Math.max(7, spanDays);
    } else if (spanDays <= 30) {
      stepDays = 2;
      bucketCount = Math.ceil(spanDays / 2);
    } else if (spanDays <= 98) {
      stepDays = 7;
      bucketCount = Math.ceil(spanDays / 7);
    } else {
      stepDays = Math.max(1, Math.ceil(spanDays / 12));
      bucketCount = Math.max(1, Math.ceil(spanDays / stepDays));
    }

    return {
      startMs:
        spanDays <= 14
          ? todayUtcStart - (bucketCount - 1) * stepDays * DAY_MS
          : earliestUtcStart,
      bucketCount,
      stepDays,
    };
  }

  return {
    startMs: todayUtcStart - (bucketCount - 1) * stepDays * DAY_MS,
    bucketCount,
    stepDays,
  };
}

function buildIntakeSeries(
  candidates: Candidate[],
  timeframe: TimeframeKey,
  nowMs: number
): IntakeBucketPoint[] {
  const timestamps = candidates
    .map((c) => getRecordTimestampMs(c.createdAt))
    .filter((ms): ms is number => ms !== null);

  const { startMs, bucketCount, stepDays } = computeTimeWindow(
    timestamps,
    timeframe,
    nowMs
  );
  const stepMs = stepDays * DAY_MS;

  const buckets: IntakeBucketPoint[] = Array.from(
    { length: bucketCount },
    (_, i) => {
      const bucketStart = startMs + i * stepMs;
      const bucketEnd = bucketStart + stepMs - 1;
      return {
        label: formatUtcDay(bucketStart),
        rangeLabel:
          stepDays === 1
            ? formatUtcDay(bucketStart)
            : `${formatUtcDay(bucketStart)} – ${formatUtcDay(bucketEnd)}`,
        count: 0,
      };
    }
  );

  for (const ms of timestamps) {
    if (ms < startMs) continue;
    const idx = Math.min(bucketCount - 1, Math.floor((ms - startMs) / stepMs));
    if (idx >= 0) {
      buckets[idx].count += 1;
    }
  }

  return buckets;
}

function parseSingleRequisitionOpenings(openingsCount: string): number {
  const val = openingsCount.trim();
  if (!val) return 1;
  const rangeMatch = /^(\d+)\s*[-–]\s*(\d+)$/.exec(val);
  if (rangeMatch) {
    return Math.max(1, Number(rangeMatch[1]));
  }
  const num = Number.parseInt(val, 10);
  if (Number.isFinite(num) && num > 0) {
    return num;
  }
  return 1;
}

function parseOpeningsSummary(recruiters: RecruiterRequest[]): {
  totalNumeric: number;
  hasBulk: boolean;
} {
  let totalNumeric = 0;
  let hasBulk = false;

  for (const r of recruiters) {
    const val = r.openingsCount.trim();
    if (!val) continue;
    if (val.toLowerCase().includes("bulk")) {
      hasBulk = true;
      continue;
    }
    const rangeMatch = /^(\d+)\s*[-–]\s*(\d+)$/.exec(val);
    if (rangeMatch) {
      totalNumeric += Number(rangeMatch[1]);
      continue;
    }
    const num = Number.parseInt(val, 10);
    if (Number.isFinite(num) && num > 0) {
      totalNumeric += num;
    }
  }

  return { totalNumeric, hasBulk };
}

function truncateIndustryLabel(name: string): string {
  if (name.length <= 16) return name;
  return `${name.slice(0, 14).trimEnd()}…`;
}

function buildSupplyDemandByIndustry(
  candidates: Candidate[],
  recruiters: RecruiterRequest[]
): SupplyDemandPoint[] {
  const byIndustry = new Map<
    string,
    { fullLabel: string; candidates: number; demand: number }
  >();

  const ensureBucket = (rawIndustry: string) => {
    const cleaned = rawIndustry.trim() || "Other";
    const key = cleaned.toLowerCase();
    const existing = byIndustry.get(key);
    if (existing) return existing;
    const entry = { fullLabel: cleaned, candidates: 0, demand: 0 };
    byIndustry.set(key, entry);
    return entry;
  };

  for (const cand of candidates) {
    ensureBucket(cand.industry).candidates += 1;
  }

  for (const req of recruiters) {
    ensureBucket(req.industry).demand += parseSingleRequisitionOpenings(
      req.openingsCount
    );
  }

  return Array.from(byIndustry.values())
    .sort((a, b) => {
      const totalDiff = b.candidates + b.demand - (a.candidates + a.demand);
      if (totalDiff !== 0) return totalDiff;
      return a.fullLabel.localeCompare(b.fullLabel);
    })
    .slice(0, 8)
    .map((entry) => ({
      label: truncateIndustryLabel(entry.fullLabel),
      fullLabel: entry.fullLabel,
      candidates: entry.candidates,
      demand: entry.demand,
    }));
}

function buildSupplyDemandOverTime(
  candidates: Candidate[],
  recruiters: RecruiterRequest[],
  timeframe: TimeframeKey,
  nowMs: number
): SupplyDemandPoint[] {
  const candTimestamps = candidates
    .map((c) => getRecordTimestampMs(c.createdAt))
    .filter((ms): ms is number => ms !== null);
  const reqTimestamps = recruiters
    .map((r) => getRecordTimestampMs(r.createdAt))
    .filter((ms): ms is number => ms !== null);

  const { startMs, bucketCount, stepDays } = computeTimeWindow(
    [...candTimestamps, ...reqTimestamps],
    timeframe,
    nowMs
  );
  const stepMs = stepDays * DAY_MS;

  const buckets: SupplyDemandPoint[] = Array.from(
    { length: bucketCount },
    (_, i) => {
      const bucketStart = startMs + i * stepMs;
      const bucketEnd = bucketStart + stepMs - 1;
      return {
        label: formatUtcDay(bucketStart),
        fullLabel:
          stepDays === 1
            ? formatUtcDay(bucketStart)
            : `${formatUtcDay(bucketStart)} – ${formatUtcDay(bucketEnd)}`,
        candidates: 0,
        demand: 0,
      };
    }
  );

  for (const ms of candTimestamps) {
    if (ms < startMs) continue;
    const idx = Math.min(bucketCount - 1, Math.floor((ms - startMs) / stepMs));
    if (idx >= 0) buckets[idx].candidates += 1;
  }

  for (const ms of reqTimestamps) {
    if (ms < startMs) continue;
    const idx = Math.min(bucketCount - 1, Math.floor((ms - startMs) / stepMs));
    if (idx >= 0) buckets[idx].demand += 1;
  }

  return buckets;
}

function escapeCsvCell(raw: string): string {
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

const CARD_SURFACE_CLASS =
  "rounded-xl border border-zinc-200 bg-white dark:border-zinc-800/80 dark:bg-[#141417]";

interface AdminOverviewClientProps {
  initialCandidates: Candidate[];
  initialRequisitions: RecruiterRequest[];
}

export default function AdminOverviewClient({
  initialCandidates,
  initialRequisitions,
}: AdminOverviewClientProps) {
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
  const [recruiters, setRecruiters] =
    useState<RecruiterRequest[]>(initialRequisitions);
  const [timeframe, setTimeframe] = useState<TimeframeKey>("all");
  const [supplyDemandMode, setSupplyDemandMode] =
    useState<SupplyDemandMode>("industry");
  const [activeTab, setActiveTab] = useState<BreakdownTab>("pipeline");
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );
  const [nowMs, setNowMs] = useState<number>(() => {
    const timestamps = [
      ...initialCandidates.map((c) => getRecordTimestampMs(c.createdAt)),
      ...initialRequisitions.map((r) => getRecordTimestampMs(r.createdAt)),
    ].filter((ms): ms is number => ms !== null);
    return timestamps.length > 0 ? Math.max(...timestamps) : 0;
  });

  useEffect(() => {
    setCandidates(initialCandidates);
  }, [initialCandidates]);

  useEffect(() => {
    setRecruiters(initialRequisitions);
  }, [initialRequisitions]);

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  const { handleUpdateCandidateStatus, handleSaveCandidateNotes } =
    useCandidateMutations(candidates, setCandidates);

  const filteredCandidates = useMemo(() => {
    if (timeframe === "all" || nowMs === 0) return candidates;
    const days = timeframe === "7d" ? 7 : timeframe === "30d" ? 30 : 90;
    const cutoffMs = nowMs - days * DAY_MS;

    return candidates.filter((c) => {
      const ms = getRecordTimestampMs(c.createdAt);
      return ms !== null && ms >= cutoffMs;
    });
  }, [candidates, timeframe, nowMs]);

  const filteredRequisitions = useMemo(() => {
    if (timeframe === "all" || nowMs === 0) return recruiters;
    const days = timeframe === "7d" ? 7 : timeframe === "30d" ? 30 : 90;
    const cutoffMs = nowMs - days * DAY_MS;

    return recruiters.filter((r) => {
      const ms = getRecordTimestampMs(r.createdAt);
      return ms !== null && ms >= cutoffMs;
    });
  }, [recruiters, timeframe, nowMs]);

  const weekAddedCount = useMemo(() => {
    if (nowMs === 0) return 0;
    const cutoff = nowMs - 7 * DAY_MS;
    return candidates.filter((c) => {
      const ms = getRecordTimestampMs(c.createdAt);
      return ms !== null && ms >= cutoff;
    }).length;
  }, [candidates, nowMs]);

  const pendingReviewCount = useMemo(
    () => filteredCandidates.filter((c) => c.status === "New").length,
    [filteredCandidates]
  );

  const immediateCount = useMemo(
    () =>
      filteredCandidates.filter((c) => c.availability === "Immediate").length,
    [filteredCandidates]
  );

  const immediatePct =
    filteredCandidates.length > 0
      ? Math.round((immediateCount / filteredCandidates.length) * 100)
      : 0;

  const activeRequisitions = useMemo(
    () => recruiters.filter((r) => r.status !== "Closed"),
    [recruiters]
  );
  const openingsSummary = useMemo(
    () => parseOpeningsSummary(activeRequisitions),
    [activeRequisitions]
  );

  const intakeSeries = useMemo(
    () => buildIntakeSeries(filteredCandidates, timeframe, nowMs || Date.now()),
    [filteredCandidates, timeframe, nowMs]
  );

  const { skillSlices, uniqueSkillCount } = useMemo<{
    skillSlices: DonutSlice[];
    uniqueSkillCount: number;
  }>(() => {
    const counts = new Map<string, { name: string; count: number }>();

    for (const cand of filteredCandidates) {
      for (const rawSkill of cand.keySkills) {
        const canonical = normalizeSkillLabel(rawSkill);
        if (!canonical) continue;
        const key = canonical.toLowerCase();
        const existing = counts.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          counts.set(key, { name: canonical, count: 1 });
        }
      }
    }

    const sorted = Array.from(counts.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name);
    });

    const topFive = sorted.slice(0, 5);
    const otherCount = sorted
      .slice(5)
      .reduce((sum, item) => sum + item.count, 0);

    const slices: DonutSlice[] = topFive.map((item, idx) => ({
      name: item.name,
      value: item.count,
      lightColor: SKILL_RING_COLORS[idx].light,
      darkColor: SKILL_RING_COLORS[idx].dark,
    }));

    if (otherCount > 0) {
      slices.push({
        name: "Other",
        value: otherCount,
        lightColor: "#CBD5E1",
        darkColor: "#64748B",
      });
    }

    return {
      skillSlices: slices,
      uniqueSkillCount: counts.size,
    };
  }, [filteredCandidates]);

  const availabilitySlices = useMemo<AvailabilitySlice[]>(() => {
    let immediate = 0;
    let shortNotice = 0;
    let extendedNotice = 0;
    let afterGraduation = 0;

    for (const c of filteredCandidates) {
      if (c.availability === "Immediate") {
        immediate += 1;
      } else if (
        c.availability === "15 Days Notice" ||
        c.availability === "30 Days Notice" ||
        c.availability === "15 Days" ||
        c.availability === "30 Days"
      ) {
        shortNotice += 1;
      } else if (
        c.availability === "60 Days Notice" ||
        c.availability === "90 Days Notice" ||
        c.availability === "60 Days"
      ) {
        extendedNotice += 1;
      } else {
        afterGraduation += 1;
      }
    }

    return [
      {
        name: "Immediate",
        value: immediate,
        lightColor: "#93C5FD",
        darkColor: "#60A5FA",
      },
      {
        name: "15–30 Days",
        value: shortNotice,
        lightColor: "#C4B5FD",
        darkColor: "#A78BFA",
      },
      {
        name: "60–90 Days",
        value: extendedNotice,
        lightColor: "#818CF8",
        darkColor: "#6366F1",
      },
      {
        name: "After Graduation",
        value: afterGraduation,
        lightColor: "#CBD5E1",
        darkColor: "#64748B",
      },
    ];
  }, [filteredCandidates]);

  const supplyDemandData = useMemo(
    () =>
      supplyDemandMode === "industry"
        ? buildSupplyDemandByIndustry(filteredCandidates, filteredRequisitions)
        : buildSupplyDemandOverTime(
            filteredCandidates,
            filteredRequisitions,
            timeframe,
            nowMs || Date.now()
          ),
    [
      supplyDemandMode,
      filteredCandidates,
      filteredRequisitions,
      timeframe,
      nowMs,
    ]
  );

  const breakdownRows = useMemo(() => {
    const total = filteredCandidates.length;

    if (activeTab === "pipeline") {
      return CANDIDATE_STATUSES.map((status) => {
        const count = filteredCandidates.filter(
          (c) => c.status === status
        ).length;
        return {
          label: status,
          count,
          pct: total > 0 ? Math.round((count / total) * 100) : 0,
        };
      });
    }

    if (activeTab === "industries") {
      const map = new Map<string, number>();
      for (const c of filteredCandidates) {
        const key = c.industry.trim() || "Unspecified";
        map.set(key, (map.get(key) ?? 0) + 1);
      }
      return Array.from(map.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([label, count]) => ({
          label,
          count,
          pct: total > 0 ? Math.round((count / total) * 100) : 0,
        }));
    }

    const skillMap = new Map<string, { label: string; count: number }>();
    for (const c of filteredCandidates) {
      for (const skill of c.keySkills) {
        const canonical = normalizeSkillLabel(skill);
        if (!canonical) continue;
        const key = canonical.toLowerCase();
        const existing = skillMap.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          skillMap.set(key, { label: canonical, count: 1 });
        }
      }
    }
    return Array.from(skillMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
      .map(({ label, count }) => ({
        label,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      }));
  }, [filteredCandidates, activeTab]);

  const recentCandidates = useMemo(
    () => filteredCandidates.slice(0, 6),
    [filteredCandidates]
  );

  const activeCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId]
  );

  const handleExportCsv = () => {
    const headers = [
      "Full Name",
      "Email",
      "Phone",
      "City & State",
      "Nationality",
      "Highest Qualification",
      "Current Job Title",
      "Industry",
      "Total Experience",
      "Preferred Industry",
      "Availability",
      "Key Skills",
      "Status",
      "Applied Date",
    ];

    const rows = filteredCandidates.map((c) => [
      c.fullName,
      c.email,
      c.phone,
      formatCandidateLocation(c),
      c.nationality,
      c.highestQualification,
      c.currentJobTitle,
      c.industry,
      c.totalExperience,
      c.preferredIndustry,
      c.availability,
      c.keySkills.join("; "),
      c.status,
      c.appliedDate,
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
    link.download = `virtus-candidates-${timeframe}-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Page Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-zinc-950 dark:text-white leading-tight">
            Analytics
          </h1>
          <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            Track talent pipeline, intake trends, and hiring velocity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 p-0.5">
            {TIMEFRAME_OPTIONS.map((opt) => {
              const selected = timeframe === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setTimeframe(opt.key)}
                  className={`px-2.5 py-1.5 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
                    selected
                      ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredCandidates.length === 0}
            className="h-9 px-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-[14px] h-[14px]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Top KPI Strip */}
      <section
        aria-label="Key recruitment metrics"
        className={`${CARD_SURFACE_CLASS} grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 dark:divide-zinc-800/80`}
      >
        <div className="p-5 flex flex-col justify-between gap-2">
          <span className="text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400">
            Total Candidates
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-heading text-[26px] font-bold text-zinc-950 dark:text-white leading-none tabular-nums">
              {filteredCandidates.length}
            </span>
            <span
              className={`text-[12px] font-medium whitespace-nowrap ${
                weekAddedCount > 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-zinc-400 dark:text-zinc-500"
              }`}
            >
              +{weekAddedCount} this week
            </span>
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-2">
          <span className="text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400">
            Pending Review
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-heading text-[26px] font-bold text-zinc-950 dark:text-white leading-none tabular-nums">
              {pendingReviewCount}
            </span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                pendingReviewCount > 0
                  ? "bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
              }`}
            >
              {pendingReviewCount > 0 ? "Needs review" : "All reviewed"}
            </span>
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-2">
          <span className="text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400">
            Immediate Joiners
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-heading text-[26px] font-bold text-zinc-950 dark:text-white leading-none tabular-nums">
              {immediateCount}
            </span>
            <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400 tabular-nums whitespace-nowrap">
              {immediatePct}% of pool
            </span>
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-2">
          <span className="text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400">
            Active Requisitions
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-heading text-[26px] font-bold text-zinc-950 dark:text-white leading-none tabular-nums">
              {activeRequisitions.length}
            </span>
            <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400 tabular-nums whitespace-nowrap">
              {openingsSummary.totalNumeric} openings
              {openingsSummary.hasBulk ? " + Bulk" : ""}
            </span>
          </div>
        </div>
      </section>

      {/* Row 1: Candidate Intake Analytics (8 cols) + Top Skills Donut (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className={`lg:col-span-8 ${CARD_SURFACE_CLASS} p-5`}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-heading text-[15px] font-semibold text-zinc-950 dark:text-white">
                Candidate Intake Analytics
              </h2>
              <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                Registrations over the selected timeframe
              </p>
            </div>
            <span className="text-[11.5px] font-medium text-zinc-500 dark:text-zinc-400 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800">
              {TIMEFRAME_OPTIONS.find((t) => t.key === timeframe)?.label}
            </span>
          </div>

          <CandidateIntakeChart data={intakeSeries} />
        </section>

        <section
          className={`lg:col-span-4 ${CARD_SURFACE_CLASS} p-5 flex flex-col h-full`}
        >
          <div className="mb-2">
            <h2 className="font-heading text-[15px] font-semibold text-zinc-950 dark:text-white">
              Top Skills
            </h2>
            <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Most frequent candidate capabilities
            </p>
          </div>

          <TopSkillsDonutChart
            slices={skillSlices}
            uniqueSkillCount={uniqueSkillCount}
          />
        </section>
      </div>

      {/* Row 2: Availability Mix (4 cols) + Top States India Map (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section
          className={`lg:col-span-4 ${CARD_SURFACE_CLASS} p-5 flex flex-col h-full`}
        >
          <div className="mb-2">
            <h2 className="font-heading text-[15px] font-semibold text-zinc-950 dark:text-white">
              Availability Mix
            </h2>
            <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Notice period breakdown
            </p>
          </div>

          <AvailabilityDonutChart
            slices={availabilitySlices}
            total={filteredCandidates.length}
          />
        </section>

        <div className="lg:col-span-8">
          <TopStatesMapCard candidates={filteredCandidates} />
        </div>
      </div>

      {/* Row 3 (Full Width, 12 cols): Talent Supply vs. Recruiter Demand */}
      <section className={`${CARD_SURFACE_CLASS} p-5`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-heading text-[15px] font-semibold text-zinc-950 dark:text-white">
              Talent Supply vs. Recruiter Demand
            </h2>
            <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              {supplyDemandMode === "industry"
                ? "Candidates compared with recruiter openings across top industries"
                : "Candidate registrations compared with recruiter requisitions over time"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3.5 text-[12px]">
              <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#6366F1]" />
                <span>Candidates</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#38BDF8]" />
                <span>
                  {supplyDemandMode === "industry"
                    ? "Recruiter Openings"
                    : "Requisitions"}
                </span>
              </span>
            </div>

            <div className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-0.5">
              {(
                [
                  { id: "industry", label: "By Industry" },
                  { id: "time", label: "Over Time" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSupplyDemandMode(opt.id)}
                  className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors ${
                    supplyDemandMode === opt.id
                      ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {supplyDemandData.length === 0 ? (
          <p className="py-12 text-center text-[12.5px] text-zinc-500 dark:text-zinc-400">
            No candidate or requisition activity recorded in this timeframe.
          </p>
        ) : (
          <SupplyDemandChart
            data={supplyDemandData}
            demandLabel={
              supplyDemandMode === "industry"
                ? "Recruiter Openings"
                : "Requisitions"
            }
          />
        )}
      </section>

      {/* Row 4 (Full Width, 12 cols): Breakdown */}
      <section className={`${CARD_SURFACE_CLASS} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-heading text-[15px] font-semibold text-zinc-950 dark:text-white">
            Breakdown
          </h2>

          <div className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-0.5">
            {(
              [
                { id: "pipeline", label: "Pipeline" },
                { id: "industries", label: "Industries" },
                { id: "skills", label: "Top Skills" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {breakdownRows.length === 0 ? (
          <p className="py-8 text-center text-[12.5px] text-zinc-500 dark:text-zinc-400">
            No candidate data available for this timeframe.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
            {breakdownRows.map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-[12.5px]">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300 truncate">
                    {row.label}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0">
                    <strong className="text-zinc-950 dark:text-white font-semibold">
                      {row.count}
                    </strong>{" "}
                    <span className="text-[11px]">({row.pct}%)</span>
                  </span>
                </div>
                <div className="h-[6px] w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-500/85 dark:bg-indigo-400/90 transition-all duration-300"
                    style={{
                      width:
                        row.count === 0 ? "0%" : `${Math.max(row.pct, 6)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Row 5 (Full Width, 12 cols): Recent Candidates (Needs Attention) */}
      <section className={`${CARD_SURFACE_CLASS} p-5 flex flex-col`}>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-heading text-[15px] font-semibold text-zinc-950 dark:text-white">
              Recent Candidates (Needs Attention)
            </h2>
            <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Latest registrations ready for recruiter review
            </p>
          </div>
          <Link
            href="/admin/candidates"
            className="text-[12.5px] font-medium text-[#4B4AEF] dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
          >
            View all &rarr;
          </Link>
        </div>

        {recentCandidates.length === 0 ? (
          <p className="py-12 text-center text-[12.5px] text-zinc-500 dark:text-zinc-400">
            No candidate registrations found in this timeframe.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800/80 text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-400 dark:text-zinc-500">
                  <th className="py-2.5 pr-4">Candidate</th>
                  <th className="py-2.5 px-4">Role &amp; Exp</th>
                  <th className="py-2.5 px-4">Availability</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {recentCandidates.map((cand) => (
                  <tr
                    key={cand.id}
                    onClick={() => setSelectedCandidateId(cand.id)}
                    className="hover:bg-zinc-50/90 dark:hover:bg-zinc-900/60 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[11.5px] font-semibold flex items-center justify-center shrink-0">
                          {getInitials(cand.fullName)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-zinc-950 dark:text-zinc-100 truncate">
                            {cand.fullName}
                          </p>
                          <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 truncate">
                            {formatCandidateLocation(cand)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200 truncate max-w-[240px]">
                        {cand.currentJobTitle}
                      </p>
                      <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 truncate">
                        {cand.totalExperience}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="text-[12.5px] text-zinc-600 dark:text-zinc-300">
                        {cand.availability}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <CandidateStatusBadge status={cand.status} />
                    </td>

                    <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCandidateId(cand.id);
                        }}
                        className="px-3 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 group-hover:border-indigo-400 dark:group-hover:border-indigo-500 text-[12px] font-medium text-zinc-800 dark:text-zinc-200 group-hover:text-[#4B4AEF] dark:group-hover:text-indigo-300 transition-colors"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <CandidateDetailDrawer
        candidate={activeCandidate}
        onClose={() => setSelectedCandidateId(null)}
        onUpdateStatus={handleUpdateCandidateStatus}
        onSaveNotes={handleSaveCandidateNotes}
      />
    </div>
  );
}
