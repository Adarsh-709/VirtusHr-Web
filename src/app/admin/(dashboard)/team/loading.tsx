import { Fragment } from "react";
import { Skeleton } from "@/components/admin/AdminSkeletons";

const STAT_WIDTHS = ["w-20", "w-28", "w-28"] as const;
const ROW_COUNT = 5;

export default function AdminTeamLoading() {
  const rows = Array.from({ length: ROW_COUNT });

  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading team management"
    >
      {/* Page Header & Breadcrumb + Inline Stats Strip */}
      <header>
        <div className="pb-[16px] border-b border-zinc-200 dark:border-zinc-800">
          <Skeleton className="h-7 w-48 rounded-md" />
          <Skeleton className="h-3.5 w-24 rounded-md mt-[10px]" />
        </div>

        <div className="flex flex-wrap items-center gap-x-[22px] sm:gap-x-0 gap-y-[10px] py-[16px] border-b border-zinc-200 dark:border-zinc-800">
          {STAT_WIDTHS.map((labelWidth, index) => (
            <Fragment key={index}>
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className="h-[18px] w-[1px] bg-zinc-200 dark:bg-zinc-800 mx-[20px] hidden sm:block shrink-0"
                />
              )}
              <div className="flex items-baseline gap-2">
                <Skeleton className="h-5 w-6" />
                <Skeleton className={`h-3.5 ${labelWidth}`} />
              </div>
            </Fragment>
          ))}
        </div>
      </header>

      {/* Section Subheader Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-3.5 w-72 max-w-full mt-1.5" />
        </div>
        <Skeleton className="h-9 w-36 rounded-lg shrink-0" />
      </div>

      {/* Team Directory Table Card */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#141417] overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50">
                <th className="py-3 px-5">
                  <Skeleton className="h-3 w-16" />
                </th>
                <th className="py-3 px-4">
                  <Skeleton className="h-3 w-10" />
                </th>
                <th className="py-3 px-4">
                  <Skeleton className="h-3 w-14" />
                </th>
                <th className="py-3 px-4">
                  <Skeleton className="h-3 w-12" />
                </th>
                <th className="py-3 px-4">
                  <Skeleton className="h-3 w-20" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
              {rows.map((_, idx) => (
                <tr key={idx}>
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-9 w-9 rounded-full shrink-0" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-6 w-24 rounded-full" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-4 w-24" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-zinc-200 dark:divide-zinc-800">
          {rows.slice(0, 4).map((_, idx) => (
            <div key={idx} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full shrink-0" />
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
