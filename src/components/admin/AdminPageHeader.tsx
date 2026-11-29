"use client";

import { Fragment, useMemo } from "react";
import { useAdminData } from "@/components/admin/AdminContext";
import type { AdminStatItem } from "@/types/admin";

interface AdminPageHeaderProps {
  title: string;
  sectionLabel: string;
  stats?: AdminStatItem[];
}

export default function AdminPageHeader({
  title,
  sectionLabel,
  stats,
}: AdminPageHeaderProps) {
  const { candidates, recruiters } = useAdminData();

  const resolvedStats = useMemo<AdminStatItem[]>(() => {
    if (stats) return stats;
    return [
      { label: "Total Candidates", value: candidates.length },
      {
        label: "New Applications",
        value: candidates.filter((c) => c.status === "New").length,
      },
      {
        label: "Active Requisitions",
        value: recruiters.filter((r) => r.status !== "Closed").length,
      },
      {
        label: "Placed Candidates",
        value: candidates.filter((c) => c.status === "Placed").length,
      },
    ];
  }, [stats, candidates, recruiters]);

  return (
    <header>
      <div className="pb-[16px] border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="font-heading text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-zinc-950 dark:text-white leading-[1.2]">
          {title}
        </h1>
        <nav
          aria-label="Breadcrumb"
          className="mt-[6px] flex items-center gap-[6px] text-[12.5px] text-zinc-500 dark:text-zinc-400"
        >
          <span>Portal</span>
          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-600">
            &rsaquo;
          </span>
          <span className="text-indigo-600 dark:text-indigo-400 font-medium">
            {sectionLabel}
          </span>
        </nav>
      </div>

      {/* Inline Horizontal Stat Strip */}
      <div
        aria-label="Key recruitment figures"
        className="flex flex-wrap items-center gap-x-[22px] sm:gap-x-0 gap-y-[10px] py-[16px] border-b border-zinc-200 dark:border-zinc-800"
      >
        {resolvedStats.map((metric, index) => (
          <Fragment key={metric.label}>
            {index > 0 && (
              <span
                aria-hidden="true"
                className="h-[18px] w-[1px] bg-zinc-200 dark:bg-zinc-800 mx-[20px] hidden sm:block shrink-0"
              />
            )}
            <div className="flex items-baseline whitespace-nowrap">
              <span className="font-heading text-[18px] font-bold text-zinc-950 dark:text-white tabular-nums">
                {metric.value}
              </span>
              <span className="text-[13px] text-zinc-500 dark:text-zinc-400 ml-[8px]">
                {metric.label}
              </span>
            </div>
          </Fragment>
        ))}
      </div>
    </header>
  );
}
