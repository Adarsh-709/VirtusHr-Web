import {
  SKELETON_CARD_CLASS,
  Skeleton,
} from "@/components/admin/AdminSkeletons";

const BAR_HEIGHTS = [42, 68, 54, 86, 62, 92, 74, 58, 80, 48, 72, 64] as const;

function DonutCardSkeleton() {
  return (
    <section
      className={`lg:col-span-4 ${SKELETON_CARD_CLASS} p-5 flex flex-col h-full`}
    >
      <div className="mb-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-44 mt-1.5" />
      </div>

      <div className="flex-1 flex items-center justify-center my-4">
        <div className="w-[164px] h-[164px] rounded-full border-[20px] border-zinc-200/80 dark:border-zinc-800/70 animate-pulse flex flex-col items-center justify-center gap-1.5">
          <Skeleton className="h-6 w-10" />
          <Skeleton className="h-2.5 w-16" />
        </div>
      </div>

      <div className="mt-2 w-full grid grid-cols-2 gap-x-3 gap-y-2.5 pt-3 border-t border-zinc-200/80 dark:border-zinc-800">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Skeleton className="w-2.5 h-2.5 rounded-sm shrink-0" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-3 w-7 shrink-0" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function AdminAnalyticsLoading() {
  return (
    <div
      className="space-y-5"
      aria-busy="true"
      aria-label="Loading analytics dashboard"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Skeleton className="h-7 w-32 rounded-lg" />
          <Skeleton className="h-3.5 w-64 mt-2" />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Skeleton className="h-9 w-72 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`${SKELETON_CARD_CLASS} p-5 flex flex-col justify-between gap-3`}
          >
            <Skeleton className="h-3.5 w-28" />
            <div className="flex items-baseline justify-between gap-2">
              <Skeleton className="h-7 w-14 rounded-lg" />
              <Skeleton className="h-3.5 w-20" />
            </div>
          </div>
        ))}
      </section>

      {/* Row 1: Candidate Intake Bar Chart (8 cols) + Top Skills Donut (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className={`lg:col-span-8 ${SKELETON_CARD_CLASS} p-5`}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3 w-56 mt-1.5" />
            </div>
            <Skeleton className="h-6 w-20 rounded-md" />
          </div>

          <div className="h-[250px] flex items-end justify-between gap-2.5 pt-6 px-2">
            {BAR_HEIGHTS.map((pct, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex items-end justify-center h-[200px]">
                  <div
                    className="w-full max-w-[22px] bg-zinc-200/80 dark:bg-zinc-800/70 animate-pulse rounded-t-md"
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <Skeleton className="h-2.5 w-6" />
              </div>
            ))}
          </div>
        </section>

        <DonutCardSkeleton />
      </div>

      {/* Row 2: Availability Mix Donut (4 cols) + Top States India Map (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <DonutCardSkeleton />

        <section
          className={`lg:col-span-8 ${SKELETON_CARD_CLASS} p-5 flex flex-col justify-between`}
        >
          <div className="flex items-center justify-between mb-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-7 w-7 rounded-md" />
          </div>

          <div className="h-[290px] sm:h-[320px] lg:h-[340px] flex items-center justify-center relative">
            <Skeleton className="w-[240px] h-[270px] rounded-2xl" />
            <div className="absolute bottom-2 right-2 flex flex-col gap-1">
              <Skeleton className="w-7 h-7 rounded-md" />
              <Skeleton className="w-7 h-7 rounded-md" />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-3 w-28" />
                <div className="flex items-center gap-3">
                  <Skeleton className="h-1.5 flex-1 rounded-full" />
                  <Skeleton className="h-3 w-8 shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Row 3: Full-Width Talent Supply vs. Recruiter Demand */}
      <section className={`${SKELETON_CARD_CLASS} p-5`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-3 w-72 mt-1.5" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-36 rounded-lg" />
          </div>
        </div>

        <div className="h-[240px] flex items-end justify-between gap-4 pt-6 px-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex items-end justify-center gap-1.5 h-[190px]">
                <div
                  className="w-3 bg-zinc-200/80 dark:bg-zinc-800/70 animate-pulse rounded-t-sm"
                  style={{ height: `${40 + ((i * 19) % 55)}%` }}
                />
                <div
                  className="w-3 bg-zinc-200/80 dark:bg-zinc-800/70 animate-pulse rounded-t-sm"
                  style={{ height: `${30 + ((i * 23) % 50)}%` }}
                />
              </div>
              <Skeleton className="h-2.5 w-12" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
