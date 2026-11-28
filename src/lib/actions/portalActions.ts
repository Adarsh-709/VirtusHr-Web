"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type {
  Candidate,
  CandidateStatus,
  PortalMutationResult,
  RecruiterRequest,
  RecruiterRequestStatus,
  WorkMode,
} from "@/types/admin";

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

const VALID_CANDIDATE_STATUSES = new Set<CandidateStatus>([
  "New",
  "Reviewing",
  "Shortlisted",
  "Interviewing",
  "Placed",
  "Rejected",
]);

const VALID_RECRUITER_STATUSES = new Set<RecruiterRequestStatus>([
  "New",
  "Contacted",
  "Sourcing",
  "Shortlist Sent",
  "Closed",
]);

const VALID_WORK_MODES = new Set<WorkMode>(["On-site", "Hybrid", "Remote"]);

function formatTimestampDate(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const day = date.getUTCDate();
  const month = MONTHS_SHORT[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeCandidateStatus(value: unknown): CandidateStatus {
  if (
    typeof value === "string" &&
    VALID_CANDIDATE_STATUSES.has(value as CandidateStatus)
  ) {
    return value as CandidateStatus;
  }
  return "New";
}

function normalizeRecruiterStatus(value: unknown): RecruiterRequestStatus {
  if (
    typeof value === "string" &&
    VALID_RECRUITER_STATUSES.has(value as RecruiterRequestStatus)
  ) {
    return value as RecruiterRequestStatus;
  }
  return "New";
}

function normalizeWorkMode(value: unknown): WorkMode {
  if (typeof value === "string" && VALID_WORK_MODES.has(value as WorkMode)) {
    return value as WorkMode;
  }
  return "On-site";
}

async function getAuthenticatedContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }
  return { supabase, user };
}

export async function fetchCandidatesAction(): Promise<Candidate[]> {
  const auth = await getAuthenticatedContext();
  if (!auth) return [];

  const { data, error } = await auth.supabase
    .from("candidates")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) {
      console.error("[fetchCandidatesAction] Supabase query failed:", error.message);
    }
    return [];
  }

  return data.map((row) => ({
    id: String(row.id),
    fullName: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone ?? ""),
    currentCityState: String(row.current_city_state ?? ""),
    nationality: String(row.nationality ?? ""),
    totalExperience: String(row.total_experience ?? ""),
    currentJobTitle: String(row.current_job_title ?? ""),
    industry: String(row.industry ?? ""),
    keySkills: normalizeStringArray(row.key_skills),
    preferredIndustry: String(row.preferred_industry ?? ""),
    availability: String(row.availability ?? ""),
    resumeFileName: row.resume_file_name ? String(row.resume_file_name) : null,
    resumeUrl: row.resume_url ? String(row.resume_url) : null,
    resumeFileSize: row.resume_file_size
      ? String(row.resume_file_size)
      : undefined,
    consentConfirmed: Boolean(row.consent_confirmed),
    status: normalizeCandidateStatus(row.status),
    adminNotes: String(row.admin_notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    appliedDate: formatTimestampDate(row.created_at),
  }));
}

export async function fetchRecruiterRequestsAction(): Promise<
  RecruiterRequest[]
> {
  const auth = await getAuthenticatedContext();
  if (!auth) return [];

  const { data, error } = await auth.supabase
    .from("recruiter_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) {
      console.error(
        "[fetchRecruiterRequestsAction] Supabase query failed:",
        error.message
      );
    }
    return [];
  }

  return data.map((row) => ({
    id: String(row.id),
    companyName: String(row.company_name ?? ""),
    contactPerson: String(row.contact_person ?? ""),
    businessEmail: String(row.business_email ?? ""),
    phone: String(row.phone ?? ""),
    websiteUrl: row.website_url ? String(row.website_url) : undefined,
    jobTitle: String(row.job_title ?? ""),
    industry: String(row.industry ?? ""),
    openingsCount: String(row.openings_count ?? "1"),
    workMode: normalizeWorkMode(row.work_mode),
    location: String(row.location ?? ""),
    experienceRange: String(row.experience_range ?? ""),
    budgetRange: row.budget_range ? String(row.budget_range) : undefined,
    mandatorySkills: normalizeStringArray(row.mandatory_skills),
    educationQualification: String(row.education_qualification ?? ""),
    jobDescription: String(row.job_description ?? ""),
    jdFileName: row.jd_file_name ? String(row.jd_file_name) : null,
    jdFileUrl: row.jd_file_url ? String(row.jd_file_url) : null,
    hiringTimeline: String(row.hiring_timeline ?? ""),
    consentConfirmed: Boolean(row.consent_confirmed),
    status: normalizeRecruiterStatus(row.status),
    adminNotes: String(row.admin_notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    submittedDate: formatTimestampDate(row.created_at),
  }));
}

export async function updateCandidateStatusAction(
  id: string,
  status: Candidate["status"]
): Promise<PortalMutationResult> {
  const auth = await getAuthenticatedContext();
  if (!auth) return { success: false, error: "Unauthorized" };

  const { error } = await auth.supabase
    .from("candidates")
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error("[updateCandidateStatusAction]", error.message);
    return { success: false, error: "Could not update candidate status." };
  }

  revalidatePath("/admin", "layout");
  return { success: true };
}

export async function updateCandidateNotesAction(
  id: string,
  adminNotes: string
): Promise<PortalMutationResult> {
  const auth = await getAuthenticatedContext();
  if (!auth) return { success: false, error: "Unauthorized" };

  const { error } = await auth.supabase
    .from("candidates")
    .update({ admin_notes: adminNotes })
    .eq("id", id);

  if (error) {
    console.error("[updateCandidateNotesAction]", error.message);
    return { success: false, error: "Could not save candidate notes." };
  }

  revalidatePath("/admin", "layout");
  return { success: true };
}

export async function updateRecruiterStatusAction(
  id: string,
  status: RecruiterRequest["status"]
): Promise<PortalMutationResult> {
  const auth = await getAuthenticatedContext();
  if (!auth) return { success: false, error: "Unauthorized" };

  const { error } = await auth.supabase
    .from("recruiter_requests")
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error("[updateRecruiterStatusAction]", error.message);
    return { success: false, error: "Could not update requisition status." };
  }

  revalidatePath("/admin", "layout");
  return { success: true };
}

export async function updateRecruiterNotesAction(
  id: string,
  adminNotes: string
): Promise<PortalMutationResult> {
  const auth = await getAuthenticatedContext();
  if (!auth) return { success: false, error: "Unauthorized" };

  const { error } = await auth.supabase
    .from("recruiter_requests")
    .update({ admin_notes: adminNotes })
    .eq("id", id);

  if (error) {
    console.error("[updateRecruiterNotesAction]", error.message);
    return { success: false, error: "Could not save requisition notes." };
  }

  revalidatePath("/admin", "layout");
  return { success: true };
}
