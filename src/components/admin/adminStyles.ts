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
    pill: "bg-[#F3F4FF] text-[#4B4AEF]",
    dot: "bg-[#4B4AEF]",
  },
  Reviewing: {
    pill: "bg-[#FFF8EB] text-[#B4690E]",
    dot: "bg-[#D99B26]",
  },
  Shortlisted: {
    pill: "bg-[#EEF7FF] text-[#1E6BB8]",
    dot: "bg-[#3B82F6]",
  },
  Interviewing: {
    pill: "bg-[#F6F2FF] text-[#6D3FD6]",
    dot: "bg-[#8B5CF6]",
  },
  Placed: {
    pill: "bg-[#ECF9F2] text-[#1F7A4D]",
    dot: "bg-[#2EA66B]",
  },
  Rejected: {
    pill: "bg-[#FDF1F2] text-[#B2414C]",
    dot: "bg-[#D96873]",
  },
};

export const RECRUITER_STATUS_STYLES: Record<
  RecruiterRequestStatus,
  { pill: string; dot: string }
> = {
  New: {
    pill: "bg-[#F3F4FF] text-[#4B4AEF]",
    dot: "bg-[#4B4AEF]",
  },
  Contacted: {
    pill: "bg-[#FFF8EB] text-[#B4690E]",
    dot: "bg-[#D99B26]",
  },
  Sourcing: {
    pill: "bg-[#EEF7FF] text-[#1E6BB8]",
    dot: "bg-[#3B82F6]",
  },
  "Shortlist Sent": {
    pill: "bg-[#F6F2FF] text-[#6D3FD6]",
    dot: "bg-[#8B5CF6]",
  },
  Closed: {
    pill: "bg-[#F5F6FA] text-[#6D7388]",
    dot: "bg-[#9AA0B5]",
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
