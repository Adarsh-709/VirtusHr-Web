import type {
  CandidateAvailability,
  CandidateStatus,
  RecruiterRequestStatus,
  WorkMode,
} from "@/types/admin";

export const CANDIDATE_STATUSES: CandidateStatus[] = [
  "New",
  "Reviewing",
  "Shortlisted",
  "Interviewing",
  "Placed",
  "Rejected",
];

export const CANDIDATE_AVAILABILITIES: CandidateAvailability[] = [
  "Immediate",
  "15 Days Notice",
  "30 Days Notice",
  "60 Days Notice",
  "90 Days Notice",
  "Available After Graduation",
];

export const RECRUITER_STATUSES: RecruiterRequestStatus[] = [
  "New",
  "Contacted",
  "Sourcing",
  "Shortlist Sent",
  "Closed",
];

export const WORK_MODES: WorkMode[] = ["On-site", "Hybrid", "Remote"];

export const INDUSTRY_FILTERS = [
  "All",
  "Technology",
  "Healthcare",
  "Manufacturing",
  "Logistics",
] as const;

export const CANDIDATE_STATUS_STYLES: Record<
  CandidateStatus,
  { pill: string; dot: string }
> = {
  New: {
    pill: "bg-[#F3F4FF] text-[#4B4AEF] dark:bg-indigo-500/15 dark:text-indigo-300",
    dot: "bg-[#4B4AEF] dark:bg-indigo-400",
  },
  Reviewing: {
    pill: "bg-[#FFF8EB] text-[#B4690E] dark:bg-amber-500/15 dark:text-amber-300",
    dot: "bg-[#D99B26] dark:bg-amber-400",
  },
  Shortlisted: {
    pill: "bg-[#EEF7FF] text-[#1E6BB8] dark:bg-sky-500/15 dark:text-sky-300",
    dot: "bg-[#3B82F6] dark:bg-sky-400",
  },
  Interviewing: {
    pill: "bg-[#F6F2FF] text-[#6D3FD6] dark:bg-violet-500/15 dark:text-violet-300",
    dot: "bg-[#8B5CF6] dark:bg-violet-400",
  },
  Placed: {
    pill: "bg-[#ECF9F2] text-[#1F7A4D] dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-[#2EA66B] dark:bg-emerald-400",
  },
  Rejected: {
    pill: "bg-[#FDF1F2] text-[#B2414C] dark:bg-rose-500/15 dark:text-rose-300",
    dot: "bg-[#D96873] dark:bg-rose-400",
  },
};

export const RECRUITER_STATUS_STYLES: Record<
  RecruiterRequestStatus,
  { pill: string; dot: string }
> = {
  New: {
    pill: "bg-[#F3F4FF] text-[#4B4AEF] dark:bg-indigo-500/15 dark:text-indigo-300",
    dot: "bg-[#4B4AEF] dark:bg-indigo-400",
  },
  Contacted: {
    pill: "bg-[#FFF8EB] text-[#B4690E] dark:bg-amber-500/15 dark:text-amber-300",
    dot: "bg-[#D99B26] dark:bg-amber-400",
  },
  Sourcing: {
    pill: "bg-[#EEF7FF] text-[#1E6BB8] dark:bg-sky-500/15 dark:text-sky-300",
    dot: "bg-[#3B82F6] dark:bg-sky-400",
  },
  "Shortlist Sent": {
    pill: "bg-[#F6F2FF] text-[#6D3FD6] dark:bg-violet-500/15 dark:text-violet-300",
    dot: "bg-[#8B5CF6] dark:bg-violet-400",
  },
  Closed: {
    pill: "bg-[#F5F6FA] text-[#6D7388] dark:bg-zinc-800 dark:text-zinc-400",
    dot: "bg-[#9AA0B5] dark:bg-zinc-500",
  },
};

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

/** Safe deterministic date display supporting both pre-formatted strings and ISO timestamps. */
export function formatAdminDate(dateStr: string): string {
  if (!dateStr || dateStr === "—") return "—";
  if (/^\d{1,2}\s[A-Za-z]{3}\s\d{4}$/.test(dateStr)) {
    return dateStr;
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  const day = parsed.getUTCDate();
  const month = MONTHS_SHORT[parsed.getUTCMonth()];
  const year = parsed.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getResumeFormatLabel(fileName: string): string {
  const ext = fileName.split(".").pop()?.toUpperCase();
  if (ext === "DOCX" || ext === "DOC" || ext === "PDF") return ext;
  return "FILE";
}

export function formatOpeningsLabel(openingsCount: string): string {
  if (openingsCount === "1") return "1 Position";
  if (openingsCount.toLowerCase() === "bulk") return "Bulk Hiring";
  return `${openingsCount} Positions`;
}

export function formatCandidateLocation(candidate: {
  currentCity?: string | null;
  currentState?: string | null;
  currentCityState: string;
}): string {
  const splitParts = [candidate.currentCity, candidate.currentState]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean);
  if (splitParts.length > 0) {
    return splitParts.join(", ");
  }
  return candidate.currentCityState;
}
