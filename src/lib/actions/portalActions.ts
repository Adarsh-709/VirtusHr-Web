"use server";

import { revalidatePath } from "next/cache";
import {
  getRecommendedCandidates,
  type CandidateRecommendation,
  type MatchableCandidate,
  type MatchableRequisition,
} from "@/lib/matching/candidateMatcher";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSuperAdminUser, requireAdminUser } from "@/lib/supabase/adminAuth";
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

const DOCUMENTS_BUCKET = "documents";
const SIGNED_URL_EXPIRY_SECONDS = 300;
const DOCUMENT_PATH_RE =
  /^(resumes|jds)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9._-]+$/;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

export type SignedDocumentUrlResult =
  | { success: true; url: string }
  | { success: false; error: string };

function formatTimestampDate(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const day = date.getUTCDate();
  const month = MONTHS_SHORT[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

function formatStoredFileSize(value: unknown): string | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const numeric = typeof value === "number" ? value : Number(value);
  if (Number.isFinite(numeric) && numeric > 0) {
    if (numeric >= 1024 * 1024) {
      return `${(numeric / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${Math.max(1, Math.round(numeric / 1024))} KB`;
  }
  const text = String(value).trim();
  return text || undefined;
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

function isValidDocumentPath(path: string): boolean {
  if (!path || path.length > 500) return false;
  if (
    path.includes("..") ||
    path.includes("\\") ||
    path.includes("?") ||
    path.includes("#") ||
    path.includes("%")
  ) {
    return false;
  }
  return DOCUMENT_PATH_RE.test(path);
}

const SUPABASE_PAGE_SIZE = 1000;

function isStorageNotFoundError(err: {
  message?: string;
  statusCode?: string | number;
}): boolean {
  if (err.statusCode === 404 || err.statusCode === "404") return true;
  return /not[\s_-]?found|does not exist/i.test(err.message ?? "");
}

export async function fetchCandidatesAction(): Promise<Candidate[]> {
  const adminUser = await requireAdminUser();
  if (!adminUser) return [];

  const adminSupabase = createAdminClient();
  const allRows: Array<Record<string, unknown>> = [];
  let cursor: { created_at: string; id: string } | null = null;

  for (;;) {
    let query = adminSupabase
      .from("candidates")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(SUPABASE_PAGE_SIZE);

    if (cursor) {
      query = query.or(
        `created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`
      );
    }

    const { data, error } = await query;

    if (error) {
      console.error("[fetchCandidatesAction] Supabase query failed:", error.message);
      return [];
    }

    if (!data || data.length === 0) break;
    allRows.push(...data);
    if (data.length < SUPABASE_PAGE_SIZE) break;

    const last = data[data.length - 1];
    if (!last?.created_at || !last?.id) break;
    cursor = { created_at: String(last.created_at), id: String(last.id) };
  }

  return allRows.map((row) => ({
    id: String(row.id),
    fullName: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone ?? ""),
    currentCityState: String(row.current_city_state ?? ""),
    currentCity: row.current_city ? String(row.current_city) : null,
    currentState: row.current_state ? String(row.current_state) : null,
    nationality: String(row.nationality ?? ""),
    highestQualification: String(row.highest_qualification ?? ""),
    totalExperience: String(row.total_experience ?? ""),
    currentJobTitle: String(row.current_job_title ?? ""),
    industry: String(row.industry ?? ""),
    keySkills: normalizeStringArray(row.key_skills),
    preferredIndustry: String(row.preferred_industry ?? ""),
    availability: String(row.availability ?? ""),
    resumeFileName: row.resume_file_name ? String(row.resume_file_name) : null,
    resumeUrl: row.resume_url ? String(row.resume_url) : null,
    resumeFileSize: formatStoredFileSize(row.resume_file_size),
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
  const adminUser = await requireAdminUser();
  if (!adminUser) return [];

  const adminSupabase = createAdminClient();
  const allRows: Array<Record<string, unknown>> = [];
  let cursor: { created_at: string; id: string } | null = null;

  for (;;) {
    let query = adminSupabase
      .from("recruiter_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(SUPABASE_PAGE_SIZE);

    if (cursor) {
      query = query.or(
        `created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`
      );
    }

    const { data, error } = await query;

    if (error) {
      console.error(
        "[fetchRecruiterRequestsAction] Supabase query failed:",
        error.message
      );
      return [];
    }

    if (!data || data.length === 0) break;
    allRows.push(...data);
    if (data.length < SUPABASE_PAGE_SIZE) break;

    const last = data[data.length - 1];
    if (!last?.created_at || !last?.id) break;
    cursor = { created_at: String(last.created_at), id: String(last.id) };
  }

  return allRows.map((row) => ({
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

/**
 * Generates a short-lived signed read URL (5 minutes) for a candidate resume
 * or recruiter JD file stored in the private `documents` bucket.
 */
export async function getSignedDocumentUrlAction(
  filePath: string
): Promise<SignedDocumentUrlResult> {
  const adminUser = await requireAdminUser();
  if (!adminUser) {
    return { success: false, error: "Unauthorized" };
  }

  const cleanedPath = String(filePath ?? "").trim();
  if (!isValidDocumentPath(cleanedPath)) {
    return { success: false, error: "Invalid document storage path." };
  }

  const adminSupabase = createAdminClient();
  const { data, error } = await adminSupabase.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUrl(cleanedPath, SIGNED_URL_EXPIRY_SECONDS);

  if (error || !data?.signedUrl) {
    console.error(
      "[getSignedDocumentUrlAction] Failed to sign document URL:",
      error?.message ?? "No signedUrl returned"
    );
    return {
      success: false,
      error: "Unable to open document right now. Please try again.",
    };
  }

  return { success: true, url: data.signedUrl };
}

export async function updateCandidateStatusAction(
  id: string,
  status: Candidate["status"]
): Promise<PortalMutationResult> {
  const adminUser = await requireAdminUser();
  if (!adminUser) return { success: false, error: "Unauthorized" };

  if (!UUID_RE.test(id) || !VALID_CANDIDATE_STATUSES.has(status)) {
    return { success: false, error: "Invalid candidate update request." };
  }

  const adminSupabase = createAdminClient();
  const { error } = await adminSupabase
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
  const adminUser = await requireAdminUser();
  if (!adminUser) return { success: false, error: "Unauthorized" };

  if (!UUID_RE.test(id)) {
    return { success: false, error: "Invalid candidate identifier." };
  }

  const normalizedNotes = String(adminNotes ?? "");
  if (normalizedNotes.length > 5000) {
    return {
      success: false,
      error: "Admin notes cannot exceed 5,000 characters.",
    };
  }

  const adminSupabase = createAdminClient();
  const { error } = await adminSupabase
    .from("candidates")
    .update({ admin_notes: normalizedNotes })
    .eq("id", id);

  if (error) {
    console.error("[updateCandidateNotesAction]", error.message);
    return { success: false, error: "Could not save candidate notes." };
  }

  revalidatePath("/admin", "layout");
  return { success: true };
}

/**
 * Permanently deletes a candidate record and its uploaded resume object (if present)
 * from private Supabase Storage. Fails closed for non-admin callers.
 */
export async function deleteCandidateAction(
  candidateId: string
): Promise<PortalMutationResult> {
  const adminUser = await requireAdminUser();
  if (!adminUser) return { success: false, error: "Unauthorized" };
  if (!isSuperAdminUser(adminUser)) {
    throw new Error("Unauthorized: Only Super Admins can delete candidates.");
  }

  if (!UUID_RE.test(candidateId)) {
    return { success: false, error: "Invalid candidate identifier." };
  }

  const adminSupabase = createAdminClient();
  const { data: candidateRow, error: fetchError } = await adminSupabase
    .from("candidates")
    .select("id, resume_url")
    .eq("id", candidateId)
    .maybeSingle();

  if (fetchError) {
    console.error("[deleteCandidateAction] Lookup failed:", fetchError.message);
    return { success: false, error: "Could not locate candidate record." };
  }

  if (!candidateRow) {
    return { success: false, error: "Candidate not found." };
  }

  const resumePath =
    typeof candidateRow.resume_url === "string"
      ? candidateRow.resume_url.trim()
      : "";

  if (resumePath) {
    if (resumePath.startsWith("resumes/") && isValidDocumentPath(resumePath)) {
      const { error: storageError } = await adminSupabase.storage
        .from(DOCUMENTS_BUCKET)
        .remove([resumePath]);

      if (storageError && !isStorageNotFoundError(storageError)) {
        console.error(
          "[deleteCandidateAction] Storage resume removal failed:",
          resumePath,
          storageError.message
        );
        return {
          success: false,
          error: "Failed to remove attached file. Please retry.",
        };
      }
    } else {
      console.warn(
        "[deleteCandidateAction] Skipping unexpected resume path:",
        resumePath
      );
    }
  }

  const { error: deleteError } = await adminSupabase
    .from("candidates")
    .delete()
    .eq("id", candidateId);

  if (deleteError) {
    console.error("[deleteCandidateAction] Delete failed:", deleteError.message);
    return { success: false, error: "Could not delete candidate." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/candidates");
  revalidatePath("/admin", "layout");
  return { success: true };
}

export async function updateRecruiterStatusAction(
  id: string,
  status: RecruiterRequest["status"]
): Promise<PortalMutationResult> {
  const adminUser = await requireAdminUser();
  if (!adminUser) return { success: false, error: "Unauthorized" };

  if (!UUID_RE.test(id) || !VALID_RECRUITER_STATUSES.has(status)) {
    return { success: false, error: "Invalid requisition update request." };
  }

  const adminSupabase = createAdminClient();
  const { error } = await adminSupabase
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
  const adminUser = await requireAdminUser();
  if (!adminUser) return { success: false, error: "Unauthorized" };

  if (!UUID_RE.test(id)) {
    return { success: false, error: "Invalid requisition identifier." };
  }

  const normalizedNotes = String(adminNotes ?? "");
  if (normalizedNotes.length > 5000) {
    return {
      success: false,
      error: "Admin notes cannot exceed 5,000 characters.",
    };
  }

  const adminSupabase = createAdminClient();
  const { error } = await adminSupabase
    .from("recruiter_requests")
    .update({ admin_notes: normalizedNotes })
    .eq("id", id);

  if (error) {
    console.error("[updateRecruiterNotesAction]", error.message);
    return { success: false, error: "Could not save requisition notes." };
  }

  revalidatePath("/admin", "layout");
  return { success: true };
}

/**
 * Permanently deletes a recruiter requisition record and its stored JD document
 * (if present) from private Supabase Storage. Fails closed for non-admin callers.
 */
export async function deleteRecruiterRequestAction(
  requestId: string
): Promise<PortalMutationResult> {
  const adminUser = await requireAdminUser();
  if (!adminUser) return { success: false, error: "Unauthorized" };
  if (!isSuperAdminUser(adminUser)) {
    throw new Error("Unauthorized: Only Super Admins can delete requisitions.");
  }

  if (!UUID_RE.test(requestId)) {
    return { success: false, error: "Invalid requisition identifier." };
  }

  const adminSupabase = createAdminClient();
  const { data: reqRow, error: fetchError } = await adminSupabase
    .from("recruiter_requests")
    .select("id, jd_file_url")
    .eq("id", requestId)
    .maybeSingle();

  if (fetchError) {
    console.error(
      "[deleteRecruiterRequestAction] Lookup failed:",
      fetchError.message
    );
    return { success: false, error: "Could not locate requisition record." };
  }

  if (!reqRow) {
    return { success: false, error: "Requisition not found." };
  }

  const jdPath =
    typeof reqRow.jd_file_url === "string" ? reqRow.jd_file_url.trim() : "";

  if (jdPath) {
    if (jdPath.startsWith("jds/") && isValidDocumentPath(jdPath)) {
      const { error: storageError } = await adminSupabase.storage
        .from(DOCUMENTS_BUCKET)
        .remove([jdPath]);

      if (storageError && !isStorageNotFoundError(storageError)) {
        console.error(
          "[deleteRecruiterRequestAction] Storage JD removal failed:",
          jdPath,
          storageError.message
        );
        return {
          success: false,
          error: "Failed to remove attached file. Please retry.",
        };
      }
    } else {
      console.warn(
        "[deleteRecruiterRequestAction] Skipping unexpected JD path:",
        jdPath
      );
    }
  }

  const { error: deleteError } = await adminSupabase
    .from("recruiter_requests")
    .delete()
    .eq("id", requestId);

  if (deleteError) {
    console.error(
      "[deleteRecruiterRequestAction] Delete failed:",
      deleteError.message
    );
    return { success: false, error: "Could not delete requisition." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/recruiters");
  revalidatePath("/admin", "layout");
  return { success: true };
}

export type RecommendedCandidatesResult =
  | { success: true; recommendations: CandidateRecommendation[] }
  | { success: false; error: string };

/**
 * Computes rule-based top <=5 candidate recommendations for a given requisition
 * completely on the server using minimal candidate columns.
 */
export async function getRecommendedCandidatesAction(
  requisitionId: string
): Promise<RecommendedCandidatesResult> {
  const adminUser = await requireAdminUser();
  if (!adminUser) {
    return { success: false, error: "Unauthorized" };
  }

  const trimmedId = String(requisitionId ?? "").trim();
  if (!UUID_RE.test(trimmedId)) {
    return { success: false, error: "Invalid requisition identifier." };
  }

  const adminSupabase = createAdminClient();
  const { data: reqRow, error: reqError } = await adminSupabase
    .from("recruiter_requests")
    .select(
      "id, job_title, industry, location, work_mode, experience_range, mandatory_skills, hiring_timeline"
    )
    .eq("id", trimmedId)
    .maybeSingle();

  if (reqError) {
    console.error(
      "[getRecommendedCandidatesAction] Requisition lookup failed:",
      reqError.message
    );
    return { success: false, error: "Unable to load requisition criteria." };
  }

  if (!reqRow) {
    return { success: false, error: "Requisition not found." };
  }

  const allCandidates: MatchableCandidate[] = [];
  let cursor: { created_at: string; id: string } | null = null;

  for (;;) {
    let query = adminSupabase
      .from("candidates")
      .select(
        "id, full_name, current_job_title, total_experience, industry, preferred_industry, key_skills, current_city, current_state, current_city_state, availability, status, created_at"
      )
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(SUPABASE_PAGE_SIZE);

    if (cursor) {
      query = query.or(
        `created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`
      );
    }

    const { data, error } = await query;

    if (error) {
      console.error(
        "[getRecommendedCandidatesAction] Candidate query failed:",
        error.message
      );
      return {
        success: false,
        error: "Unable to compute candidate recommendations.",
      };
    }

    if (!data || data.length === 0) break;

    for (const row of data) {
      allCandidates.push({
        id: String(row.id),
        full_name: String(row.full_name ?? ""),
        current_job_title: String(row.current_job_title ?? ""),
        total_experience: String(row.total_experience ?? ""),
        industry: String(row.industry ?? ""),
        preferred_industry: String(row.preferred_industry ?? ""),
        key_skills: normalizeStringArray(row.key_skills),
        current_city: row.current_city ? String(row.current_city) : null,
        current_state: row.current_state ? String(row.current_state) : null,
        current_city_state: String(row.current_city_state ?? ""),
        availability: String(row.availability ?? ""),
        status: String(row.status ?? ""),
        created_at: row.created_at ? String(row.created_at) : null,
      });
    }

    if (data.length < SUPABASE_PAGE_SIZE) break;
    const last = data[data.length - 1];
    if (!last?.created_at || !last?.id) break;
    cursor = { created_at: String(last.created_at), id: String(last.id) };
  }

  const requisitionCriteria: MatchableRequisition = {
    id: String(reqRow.id),
    job_title: String(reqRow.job_title ?? ""),
    industry: String(reqRow.industry ?? ""),
    location: String(reqRow.location ?? ""),
    work_mode: String(reqRow.work_mode ?? "On-site"),
    experience_range: String(reqRow.experience_range ?? ""),
    mandatory_skills: normalizeStringArray(reqRow.mandatory_skills),
    hiring_timeline: String(reqRow.hiring_timeline ?? ""),
  };

  const recommendations = getRecommendedCandidates(
    requisitionCriteria,
    allCandidates
  );

  return { success: true, recommendations };
}
