import { FileText } from "lucide-react";
import { CandidateStatusBadge } from "@/components/admin/StatusBadge";
import {
  formatCandidateLocation,
  getInitials,
} from "@/components/admin/adminStyles";
import type { Candidate } from "@/types/admin";

interface CandidateCardProps {
  candidate: Candidate;
  onSelect: (candidate: Candidate) => void;
}

export default function CandidateCard({
  candidate,
  onSelect,
}: CandidateCardProps) {
  return (
    <article
      onClick={() => onSelect(candidate)}
      className="bg-white dark:bg-zinc-900/70 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-indigo-400/50 dark:hover:border-indigo-500/50 hover:shadow-[0_10px_30px_-15px_rgba(75,74,239,0.12)] transition-all duration-200 p-[22px] flex flex-col items-center text-center relative min-w-0 cursor-pointer group"
    >
      {/* Top-Right Subtle Status Pill */}
      <div className="absolute top-[16px] right-[16px]">
        <CandidateStatusBadge status={candidate.status} />
      </div>

      {/* Centered Monogram Avatar */}
      <div className="w-[60px] h-[60px] rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[17px] font-semibold flex items-center justify-center border border-indigo-100 dark:border-indigo-500/30 mt-[22px] mb-[16px] shrink-0">
        {getInitials(candidate.fullName)}
      </div>

      {/* Name & Current / Most Recent Job Title */}
      <h3 className="font-heading text-[15px] font-semibold text-zinc-950 dark:text-zinc-100 leading-snug max-w-full truncate">
        {candidate.fullName}
      </h3>
      <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-[3px] line-clamp-1 max-w-full">
        {candidate.currentJobTitle}
      </p>

      {/* Understated Metadata Line */}
      <p className="text-[12px] text-zinc-400 dark:text-zinc-500 mt-[10px] truncate max-w-full">
        {formatCandidateLocation(candidate)} &middot; {candidate.totalExperience}
      </p>

      {/* Subtle Availability Pill */}
      <span className="mt-[8px] inline-flex items-center px-[9px] py-[2.5px] rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[11px] font-medium whitespace-nowrap">
        Available: {candidate.availability}
      </span>

      {/* Primary Soft-Indigo Action Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(candidate);
        }}
        className="mt-[18px] w-full bg-[#6366F1]/90 hover:bg-[#4B4AEF] text-white text-[12.5px] font-medium py-[9px] px-[12px] rounded-lg inline-flex items-center justify-center gap-[7px] transition-colors whitespace-nowrap"
      >
        <FileText className="w-[14px] h-[14px] shrink-0" />
        <span>View Profile &amp; Resume</span>
      </button>
    </article>
  );
}
