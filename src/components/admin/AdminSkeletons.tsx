export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`bg-zinc-200/80 dark:bg-zinc-800/70 animate-pulse rounded-md ${className}`}
    />
  );
}

export const SKELETON_CARD_CLASS =
  "rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/50";

export function AdminTableSkeleton({
  variant,
}: {
  variant: "candidates" | "recruiters";
}) {
  const rows = Array.from({ length: 8 });
  const isCandidates = variant === "candidates";

  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading table">
      {/* Page Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Skeleton className="h-7 w-44 rounded-lg" />
          <Skeleton className="h-3.5 w-72 mt-2" />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>

      {/* Main Table Card */}
      <section className={SKELETON_CARD_CLASS}>
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-zinc-200/80 dark:border-zinc-800/60">
          <Skeleton className="h-9 w-full sm:max-w-[290px] rounded-lg" />
          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <Skeleton className="h-9 w-24 rounded-lg" />
            <Skeleton className="h-9 w-28 rounded-lg" />
          </div>
        </div>

        {/* Table Skeleton */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200/80 dark:border-zinc-800/60">
                <th className="py-3.5 pl-4 pr-2.5 min-[1400px]:px-4">
                  <Skeleton className="h-3.5 w-20" />
                </th>
                <th className="py-3.5 px-2.5 min-[1400px]:px-4">
                  <Skeleton className="h-3.5 w-20" />
                </th>
                <th className="py-3.5 px-2.5 min-[1400px]:px-4">
                  <Skeleton className="h-3.5 w-16" />
                </th>
                <th className="py-3.5 px-2.5 min-[1400px]:px-4">
                  <Skeleton className="h-3.5 w-20" />
                </th>
                <th className="py-3.5 px-2.5 min-[1400px]:px-4">
                  <Skeleton className="h-3.5 w-14" />
                </th>
                <th className="py-3.5 px-2.5 min-[1400px]:px-4">
                  <Skeleton className="h-3.5 w-16" />
                </th>
                <th className="py-3.5 pl-2.5 pr-4 min-[1400px]:px-4">
                  <Skeleton className="h-3.5 w-10 mx-auto" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/60">
              {rows.map((_, idx) => (
                <tr key={idx}>
                  {/* Col 1: Candidate (avatar + name/city) OR Company/Contact */}
                  <td className="py-3.5 pl-4 pr-2.5 min-[1400px]:px-4">
                    <div className="flex items-center gap-2.5">
                      {isCandidates && (
                        <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                      )}
                      <div className="space-y-1.5">
                        <Skeleton className="h-3.5 w-28" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                  </td>

                  {/* Col 2: Role / Experience OR Role / Openings */}
                  <td className="py-3.5 px-2.5 min-[1400px]:px-4">
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-32" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </td>

                  {/* Col 3: 2 Skill pills OR Work Mode / Location */}
                  <td className="py-3.5 px-2.5 min-[1400px]:px-4">
                    {isCandidates ? (
                      <div className="flex items-center gap-1.5">
                        <Skeleton className="h-5 w-14 rounded-md" />
                        <Skeleton className="h-5 w-14 rounded-md" />
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <Skeleton className="h-3.5 w-16" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    )}
                  </td>

                  {/* Col 4: Availability / Urgency pill */}
                  <td className="py-3.5 px-2.5 min-[1400px]:px-4">
                    <Skeleton className="h-5 w-24 rounded-md" />
                  </td>

                  {/* Col 5: Status pill */}
                  <td className="py-3.5 px-2.5 min-[1400px]:px-4">
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </td>

                  {/* Col 6: Date */}
                  <td className="py-3.5 px-2.5 min-[1400px]:px-4">
                    <Skeleton className="h-3.5 w-20" />
                  </td>

                  {/* Col 7: Action dots */}
                  <td className="py-3.5 pl-2.5 pr-4 min-[1400px]:px-4">
                    <Skeleton className="h-6 w-6 rounded-md mx-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-t border-zinc-200/80 dark:border-zinc-800/60">
          <Skeleton className="h-3.5 w-32" />
          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
        </div>
      </section>
    </div>
  );
}
