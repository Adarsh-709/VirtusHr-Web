"use client";

import Link from "next/link";
import { AlertCircle, ArrowUpRight, SearchX } from "lucide-react";
import { formatCandidateLocation } from "@/components/admin/adminStyles";
import type { CandidateRecommendation } from "@/lib/matching/candidateMatcher";

interface RecommendedCandidatesSectionProps {
  recommendations: CandidateRecommendation[];
  loading: boolean;
  error: string | null;
  onNavigate?: () => void;
}

function getScoreBadgeClasses(score: number): string {
  if (score >= 75) {
    return "bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25";
  }
  if (score >= 60) {
    return "bg-indigo-500/10 text-[#4B4AEF] border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25";
  }
  return "bg-amber-500/10 text-amber-700 border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25";
}

export default function RecommendedCandidatesSection({
  recommendations,
  loading,
  error,
  onNavigate,
}: RecommendedCandidatesSectionProps) {
  return (
    <section className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/70 space-y-3.5">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Recommended Candidates
          </h3>
          {!loading && !error && recommendations.length > 0 && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-medium leading-none bg-indigo-50 text-[#4B4AEF] border border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25">
              {recommendations.length}{" "}
              {recommendations.length === 1 ? "match" : "matches"}
            </span>
          )}
        </div>
        <span className="text-[11.5px] text-zinc-400 dark:text-zinc-500">
          Rule-based match &bull; Top 5 above 40%
        </span>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-2.5" aria-busy="true" aria-label="Loading recommendations">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/40 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="h-3.5 w-36 rounded bg-zinc-200/80 dark:bg-zinc-800/70 animate-pulse" />
                  <div className="h-3 w-28 rounded bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse" />
                </div>
                <div className="h-5 w-20 rounded-md bg-zinc-200/80 dark:bg-zinc-800/70 animate-pulse" />
              </div>
              <div className="flex gap-1.5">
                <div className="h-5 w-16 rounded-md bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse" />
                <div className="h-5 w-14 rounded-md bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-rose-500/10 border border-red-200/80 dark:border-rose-500/30 px-3.5 py-2.5 text-[12.5px] text-red-700 dark:text-rose-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && recommendations.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700/80 bg-zinc-50/70 dark:bg-zinc-900/40 px-5 py-6 text-center space-y-2.5">
          <div className="w-9 h-9 mx-auto rounded-lg bg-zinc-100 dark:bg-zinc-800/90 text-zinc-400 dark:text-zinc-500 flex items-center justify-center">
            <SearchX className="w-[18px] h-[18px]" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <p className="text-[13.5px] font-semibold text-zinc-900 dark:text-zinc-100">
              No recommended candidates found
            </p>
            <p className="text-[12px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              No active candidates scored above 40% for this requisition. Please
              review the candidate directory manually.
            </p>
          </div>
          <div className="pt-1">
            <Link
              href="/admin/candidates"
              onClick={onNavigate}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 px-3 py-1.5 text-[12px] font-medium text-zinc-700 dark:text-zinc-200 transition-colors"
            >
              <span>Browse Candidates Manually</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Recommendations List (Top <= 5) */}
      {!loading && !error && recommendations.length > 0 && (
        <div className="space-y-2.5">
          {recommendations.map((rec) => {
            const { candidate, score, matchedSkills, missingSkills, reasons } =
              rec;
            const locationLabel = formatCandidateLocation({
              currentCity: candidate.current_city,
              currentState: candidate.current_state,
              currentCityState: candidate.current_city_state,
            });

            return (
              <Link
                key={candidate.id}
                href={`/admin/candidates?candidateId=${encodeURIComponent(candidate.id)}`}
                onClick={onNavigate}
                className="group block rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/45 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:bg-white dark:hover:bg-zinc-900 p-3.5 transition-all"
              >
                {/* Top Line: Candidate Name + Title & Score Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-zinc-950 dark:text-white group-hover:text-[#4B4AEF] dark:group-hover:text-indigo-300 transition-colors truncate">
                      {candidate.full_name}
                    </p>
                    <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                      {candidate.current_job_title || "Role not specified"}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold leading-none tabular-nums ${getScoreBadgeClasses(score)}`}
                    >
                      {score}% Match
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 group-hover:text-[#4B4AEF] dark:group-hover:text-indigo-300 transition-colors" />
                  </div>
                </div>

                {/* Middle: Matched Skills, Missing Skills & Concise Reasons */}
                {(matchedSkills.length > 0 ||
                  missingSkills.length > 0 ||
                  reasons.length > 0) && (
                  <div className="mt-2.5 space-y-2">
                    {(matchedSkills.length > 0 || missingSkills.length > 0) && (
                      <div className="flex flex-wrap gap-1.5">
                        {matchedSkills.map((skill) => (
                          <span
                            key={`matched-${skill}`}
                            className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25"
                          >
                            {skill}
                          </span>
                        ))}
                        {missingSkills.slice(0, 3).map((skill) => (
                          <span
                            key={`missing-${skill}`}
                            title="Missing mandatory skill"
                            className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-normal text-zinc-500 dark:text-zinc-400 border border-zinc-200/80 dark:border-zinc-700/80"
                          >
                            Missing: {skill}
                          </span>
                        ))}
                        {missingSkills.length > 3 && (
                          <span className="inline-flex items-center px-1.5 py-0.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                            +{missingSkills.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    {reasons.length > 0 && (
                      <p className="text-[12px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {reasons.join(" · ")}
                      </p>
                    )}
                  </div>
                )}

                {/* Footer / Meta Line */}
                <div className="mt-2.5 pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{candidate.total_experience || "Exp. N/A"}</span>
                  {locationLabel && (
                    <>
                      <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                        &bull;
                      </span>
                      <span>{locationLabel}</span>
                    </>
                  )}
                  {candidate.availability && (
                    <>
                      <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                        &bull;
                      </span>
                      <span>{candidate.availability}</span>
                    </>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
