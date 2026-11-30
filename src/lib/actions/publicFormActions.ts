"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import {
  normalizeEmail,
  normalizeJobTitle,
  normalizeSkillLabel,
  normalizeStateOrCountry,
  normalizeTitleCase,
} from "@/lib/formatters/candidateText";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { createAdminClient } from "@/lib/supabase/admin";

export interface CreateResumeUploadInput {
  fileName: string;
  fileSize: number;
  fileType: string;
}

export type CreateResumeUploadResult =
  | { success: true; path: string; token: string; signature: string }
  | { success: false; error: string };

export interface RemovePendingResumeInput {
  resumePath: string;
  resumeUploadSignature: string;
}

export interface CandidateRegistrationPayload {
  fullName: string;
  email: string;
  phone: string;
  currentCity: string;
  currentState: string;
  currentCityState?: string;
  nationality: string;
  highestQualification: string;
  totalExperience: string;
  currentJobTitle: string;
  industry: string;
  keySkills: string[];
  preferredIndustry: string;
  availability: string;
  resumeFileName?: string | null;
  resumePath?: string | null;
  resumeUploadSignature?: string | null;
  consentConfirmed: boolean;
  honeypot?: string;
}

export interface RecruiterRequestPayload {
  companyName: string;
  contactPerson: string;
  businessEmail: string;
  phone: string;
  websiteUrl?: string;
  jobTitle: string;
  openingsCount: number | string;
  industry: string;
  location: string;
  workMode: string;
  experienceRange: string;
  educationQualification: string;
  budgetRange?: string;
  mandatorySkills: string[];
  hiringTimeline: string;
  jobDescription: string;
  jdFileName?: string | null;
  jdFilePath?: string | null;
  jdFileSignature?: string | null;
  consentConfirmed: boolean;
  honeypot?: string;
}

export type PublicFormResult =
  | { success: true }
  | {
      success: false;
      error: string;
      resumeRemoved?: boolean;
      jdRemoved?: boolean;
    };

const DOCUMENTS_BUCKET = "documents";
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(["pdf", "doc", "docx"]);
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const RESUME_PATH_RE = /^resumes\/\d+-[0-9a-f-]+-[a-zA-Z0-9._-]+$/;
const EMAIL_RE = /^[^\s@*%\\]+@[^\s@*%\\]+\.[^\s@*%\\]+$/;

const UPLOAD_URL_RATE_LIMIT = { limit: 10, windowMs: 15 * 60 * 1000 };
const CLEANUP_RATE_LIMIT = { limit: 20, windowMs: 15 * 60 * 1000 };
const REGISTRATION_RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };
const RECRUITER_RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };
const JD_UPLOAD_RATE_LIMIT = { limit: 10, windowMs: 15 * 60 * 1000 };

export interface RemovePendingJdInput {
  jdPath: string;
  jdUploadSignature: string;
}

async function removeUncommittedJdSafely(
  adminSupabase: ReturnType<typeof createAdminClient>,
  jdPath: string
): Promise<boolean> {
  if (!isValidJdPath(jdPath)) return false;

  const { data: committedReq, error: lookupError } = await adminSupabase
    .from("recruiter_requests")
    .select("id")
    .eq("jd_file_url", jdPath)
    .limit(1)
    .maybeSingle<{ id: string }>();

  if (lookupError) {
    console.error(
      "[removeUncommittedJdSafely] Requisition JD lookup error:",
      lookupError
    );
    return false;
  }

  if (committedReq) {
    return false;
  }

  try {
    const { error } = await adminSupabase.storage
      .from(DOCUMENTS_BUCKET)
      .remove([jdPath]);
    if (error) {
      console.error(
        "[removeUncommittedJdSafely] Failed to remove JD from storage:",
        error
      );
      return false;
    }
    return true;
  } catch (err) {
    console.error(
      "[removeUncommittedJdSafely] Exception while removing JD from storage:",
      err
    );
    return false;
  }
}

/**
 * Deletes an unsubmitted JD document from the private `documents` bucket after
 * validating path shape, non-expired HMAC signature, and confirming no
 * committed requisition references the object.
 */
export async function removePendingJdAction(
  input: RemovePendingJdInput
): Promise<{ success: boolean }> {
  try {
    const clientIp = await getClientIp();
    const rate = checkRateLimit(
      `jd-cleanup:${clientIp}`,
      CLEANUP_RATE_LIMIT
    );
    if (!rate.allowed) {
      return { success: false };
    }

    const jdPath = String(input?.jdPath ?? "").trim();
    const signature = String(input?.jdUploadSignature ?? "").trim();

    if (!isValidJdPath(jdPath) || !verifyJdPathSignature(jdPath, signature)) {
      return { success: false };
    }

    const adminSupabase = createAdminClient();
    const removed = await removeUncommittedJdSafely(adminSupabase, jdPath);
    return { success: removed };
  } catch (err) {
    console.error("[removePendingJdAction] Unexpected error:", err);
    return { success: false };
  }
}

const JD_PATH_RE = /^jds\/\d+-[0-9a-f-]+-[a-zA-Z0-9._-]+$/;

function isValidJdPath(path: string | null | undefined): path is string {
  if (typeof path !== "string") return false;
  if (!JD_PATH_RE.test(path) || path.includes("..")) return false;
  return ALLOWED_EXTENSIONS.has(getFileExtension(path));
}

function signJdPath(path: string): string {
  const expiresAtMs = Date.now() + RESUME_SIGNATURE_TTL_MS;
  const mac = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`jd-upload:${path}:${expiresAtMs}`)
    .digest("hex");
  return `${expiresAtMs}.${mac}`;
}

function verifyJdPathSignature(path: string, signature: string): boolean {
  if (typeof path !== "string" || typeof signature !== "string") return false;
  const match = /^([1-9]\d{0,15})\.([0-9a-f]{64})$/i.exec(signature.trim());
  if (!match) return false;
  const expiresAtMs = Number(match[1]);
  if (!Number.isSafeInteger(expiresAtMs) || expiresAtMs <= Date.now()) return false;
  const expected = Buffer.from(
    crypto
      .createHmac("sha256", getSigningSecret())
      .update(`jd-upload:${path}:${expiresAtMs}`)
      .digest("hex"),
    "hex"
  );
  const provided = Buffer.from(match[2], "hex");
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(expected, provided);
}

export type CreateJdUploadResult =
  | { success: true; path: string; token: string; signature: string }
  | { success: false; error: string };

export async function createJdUploadUrlAction(
  input: CreateResumeUploadInput
): Promise<CreateJdUploadResult> {
  try {
    const clientIp = await getClientIp();
    const rate = checkRateLimit(`jd-upload-url:${clientIp}`, JD_UPLOAD_RATE_LIMIT);
    if (!rate.allowed) {
      return {
        success: false,
        error: "Too many upload attempts. Please wait a few minutes and try again.",
      };
    }

    const fileName = String(input?.fileName ?? "");
    const fileSize = Number(input?.fileSize);
    const mimeType = normalizeMimeType(input?.fileType);
    const sanitizedFileName = sanitizeStorageFileName(fileName);

    if (!sanitizedFileName) {
      return { success: false, error: "Please upload a valid PDF, DOC, or DOCX document." };
    }
    if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return { success: false, error: "Unsupported file type. Only PDF, DOC, or DOCX files are allowed." };
    }
    if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > MAX_RESUME_BYTES) {
      return { success: false, error: "JD file size must be between 1 byte and 5 MB." };
    }

    const path = `jds/${Date.now()}-${crypto.randomUUID()}-${sanitizedFileName}`;
    if (!isValidJdPath(path)) {
      return { success: false, error: "Unable to prepare JD upload path. Please rename the file and try again." };
    }

    const adminSupabase = createAdminClient();
    const { data, error } = await adminSupabase.storage
      .from(DOCUMENTS_BUCKET)
      .createSignedUploadUrl(path);

    if (error || !data?.token) {
      console.error("[createJdUploadUrlAction] Failed to mint signed upload URL:", error);
      return { success: false, error: "Unable to initialize JD upload right now. Please try again." };
    }

    const signature = signJdPath(data.path);
    return { success: true, path: data.path, token: data.token, signature };
  } catch (err) {
    console.error("[createJdUploadUrlAction] Unexpected error:", err);
    return { success: false, error: "Unable to initialize JD upload right now. Please try again." };
  }
}

function normalizeMimeType(mimeType: string | null | undefined): string {
  return String(mimeType ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();
}

function getFileExtension(fileName: string): string {
  const base = fileName.trim().split(/[/\\]/).pop() ?? "";
  const lastDot = base.lastIndexOf(".");
  if (lastDot <= 0) return "";
  return base.slice(lastDot + 1).toLowerCase();
}

function sanitizeStorageFileName(fileName: string): string | null {
  const rawBase = fileName.trim().split(/[/\\]/).pop() ?? "";
  const lastDot = rawBase.lastIndexOf(".");
  if (lastDot <= 0) return null;

  const ext = rawBase.slice(lastDot + 1).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) return null;

  const stemCleaned = rawBase
    .slice(0, lastDot)
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "")
    .slice(0, 80);

  return `${stemCleaned || "resume"}.${ext}`;
}

function isValidResumePath(path: string | null | undefined): path is string {
  if (typeof path !== "string") return false;
  if (!RESUME_PATH_RE.test(path) || path.includes("..")) return false;
  return ALLOWED_EXTENSIONS.has(getFileExtension(path));
}

const RESUME_SIGNATURE_TTL_MS = 30 * 60 * 1000;

function getSigningSecret(): string {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!secret) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY environment variable for resume signature."
    );
  }
  return secret;
}

function computeResumePathMac(path: string, expiresAtMs: number): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(`resume-upload:${path}:${expiresAtMs}`)
    .digest("hex");
}

function signResumePath(path: string): string {
  const expiresAtMs = Date.now() + RESUME_SIGNATURE_TTL_MS;
  const mac = computeResumePathMac(path, expiresAtMs);
  return `${expiresAtMs}.${mac}`;
}

function verifyResumePathSignature(path: string, signature: string): boolean {
  if (typeof path !== "string" || typeof signature !== "string") {
    return false;
  }

  const match = /^([1-9]\d{0,15})\.([0-9a-f]{64})$/i.exec(signature.trim());
  if (!match) {
    return false;
  }

  const expiresAtMs = Number(match[1]);
  if (!Number.isSafeInteger(expiresAtMs) || expiresAtMs <= Date.now()) {
    return false;
  }

  const expected = Buffer.from(computeResumePathMac(path, expiresAtMs), "hex");
  const provided = Buffer.from(match[2], "hex");
  if (expected.length !== provided.length) {
    return false;
  }

  return crypto.timingSafeEqual(expected, provided);
}

function normalizeKeySkills(skills: unknown): string[] {
  if (!Array.isArray(skills)) return [];
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const item of skills) {
    const normalized = normalizeSkillLabel(String(item ?? "")).slice(0, 80);
    if (!normalized) continue;
    const lower = normalized.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    cleaned.push(normalized);
    if (cleaned.length >= 50) break;
  }

  return cleaned;
}

async function removeStorageObjectSafely(
  adminSupabase: ReturnType<typeof createAdminClient>,
  objectPath: string
): Promise<boolean> {
  if (!isValidResumePath(objectPath)) return false;

  try {
    const { error } = await adminSupabase.storage
      .from(DOCUMENTS_BUCKET)
      .remove([objectPath]);
    if (error) {
      console.error(
        "[publicFormActions] Failed to remove resume from storage:",
        error
      );
      return false;
    }
    return true;
  } catch (err) {
    console.error(
      "[publicFormActions] Exception while removing resume from storage:",
      err
    );
    return false;
  }
}

/**
 * Validates file metadata, enforces per-IP rate limits, and mints a short-lived
 * Supabase signed upload token bound by an HMAC-SHA256 path signature.
 */
export async function createResumeUploadUrlAction(
  input: CreateResumeUploadInput
): Promise<CreateResumeUploadResult> {
  try {
    const clientIp = await getClientIp();
    const rate = checkRateLimit(
      `resume-upload-url:${clientIp}`,
      UPLOAD_URL_RATE_LIMIT
    );
    if (!rate.allowed) {
      return {
        success: false,
        error: "Too many upload attempts. Please wait a few minutes and try again.",
      };
    }

    const fileName = String(input?.fileName ?? "");
    const fileSize = Number(input?.fileSize);
    const mimeType = normalizeMimeType(input?.fileType);
    const sanitizedFileName = sanitizeStorageFileName(fileName);

    if (!sanitizedFileName) {
      return {
        success: false,
        error: "Please upload a valid PDF, DOC, or DOCX document.",
      };
    }

    if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return {
        success: false,
        error: "Unsupported file type. Only PDF, DOC, or DOCX files are allowed.",
      };
    }

    if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > MAX_RESUME_BYTES) {
      return {
        success: false,
        error: "Resume file size must be between 1 byte and 5 MB.",
      };
    }

    const path = `resumes/${Date.now()}-${crypto.randomUUID()}-${sanitizedFileName}`;
    if (!isValidResumePath(path)) {
      return {
        success: false,
        error: "Unable to prepare resume upload path. Please rename the file and try again.",
      };
    }

    const adminSupabase = createAdminClient();
    const { data, error } = await adminSupabase.storage
      .from(DOCUMENTS_BUCKET)
      .createSignedUploadUrl(path);

    if (error || !data?.token) {
      console.error(
        "[createResumeUploadUrlAction] Failed to mint signed upload URL:",
        error
      );
      return {
        success: false,
        error: "Unable to initialize resume upload right now. Please try again.",
      };
    }

    const signature = signResumePath(data.path);
    return {
      success: true,
      path: data.path,
      token: data.token,
      signature,
    };
  } catch (err) {
    console.error("[createResumeUploadUrlAction] Unexpected error:", err);
    return {
      success: false,
      error: "Unable to initialize resume upload right now. Please try again.",
    };
  }
}

async function removeUncommittedResumeSafely(
  adminSupabase: ReturnType<typeof createAdminClient>,
  resumePath: string
): Promise<boolean> {
  const { data: committedCandidate, error: lookupError } = await adminSupabase
    .from("candidates")
    .select("id")
    .eq("resume_url", resumePath)
    .limit(1)
    .maybeSingle<{ id: string }>();

  if (lookupError) {
    console.error(
      "[removeUncommittedResumeSafely] Candidate resume lookup error:",
      lookupError
    );
    return false;
  }

  if (committedCandidate) {
    return false;
  }

  return removeStorageObjectSafely(adminSupabase, resumePath);
}

/**
 * Deletes an unsubmitted resume from the private `documents` bucket after
 * validating path shape, non-expired timing-safe HMAC signature, and verifying
 * no committed candidate row references the object.
 */
export async function removePendingResumeAction(
  input: RemovePendingResumeInput
): Promise<{ success: boolean }> {
  try {
    const clientIp = await getClientIp();
    const rate = checkRateLimit(
      `resume-cleanup:${clientIp}`,
      CLEANUP_RATE_LIMIT
    );
    if (!rate.allowed) {
      return { success: false };
    }

    const resumePath = String(input?.resumePath ?? "").trim();
    const signature = String(input?.resumeUploadSignature ?? "").trim();

    if (
      !isValidResumePath(resumePath) ||
      !verifyResumePathSignature(resumePath, signature)
    ) {
      return { success: false };
    }

    const adminSupabase = createAdminClient();
    const removed = await removeUncommittedResumeSafely(
      adminSupabase,
      resumePath
    );
    return { success: removed };
  } catch (err) {
    console.error("[removePendingResumeAction] Unexpected error:", err);
    return { success: false };
  }
}

interface ExistingCandidateRow {
  id: string;
}

async function findCandidateByNormalizedEmail(
  adminSupabase: ReturnType<typeof createAdminClient>,
  normalizedEmail: string
): Promise<{ data: ExistingCandidateRow | null; error: unknown }> {
  const { data, error } = await adminSupabase
    .from("candidates")
    .select("id")
    .eq("email", normalizedEmail)
    .limit(1)
    .maybeSingle<ExistingCandidateRow>();

  return { data: data ?? null, error };
}

/**
 * Validates candidate registration inputs, enforces honeypot + per-IP rate limits,
 * verifies any uploaded resume object in private storage, and inserts a new
 * candidate profile while rejecting duplicate lowercase emails.
 */
export async function submitCandidateRegistrationAction(
  payload: CandidateRegistrationPayload
): Promise<PublicFormResult> {
  try {
    if (String(payload?.honeypot ?? "").trim().length > 0) {
      return {
        success: false,
        error: "Unable to submit registration right now. Please try again.",
      };
    }

    const clientIp = await getClientIp();
    const rate = checkRateLimit(
      `candidate-registration:${clientIp}`,
      REGISTRATION_RATE_LIMIT
    );
    if (!rate.allowed) {
      return {
        success: false,
        error: "Too many registration attempts. Please wait a few minutes and try again.",
      };
    }

    const fullName = normalizeTitleCase(String(payload?.fullName ?? ""));
    const normalizedEmail = normalizeEmail(String(payload?.email ?? ""));
    const phone = String(payload?.phone ?? "").trim();
    const currentCity = normalizeTitleCase(String(payload?.currentCity ?? ""));
    const currentState = normalizeStateOrCountry(
      String(payload?.currentState ?? "")
    );
    const currentCityState =
      currentCity && currentState
        ? `${currentCity}, ${currentState}`
        : String(payload?.currentCityState ?? "").trim();
    const nationality = normalizeTitleCase(String(payload?.nationality ?? ""));
    const highestQualification = String(
      payload?.highestQualification ?? ""
    ).trim();
    const totalExperience = String(payload?.totalExperience ?? "").trim();
    const currentJobTitle = normalizeJobTitle(
      String(payload?.currentJobTitle ?? "")
    );
    const industry = String(payload?.industry ?? "").trim();
    const preferredIndustry = String(payload?.preferredIndustry ?? "").trim();
    const availability = String(payload?.availability ?? "").trim();
    const keySkills = normalizeKeySkills(payload?.keySkills);
    const phoneDigits = phone.replace(/\D/g, "");

    if (
      fullName.length < 2 ||
      fullName.length > 120 ||
      !EMAIL_RE.test(normalizedEmail) ||
      normalizedEmail.length > 254 ||
      phoneDigits.length < 10 ||
      phone.length > 40 ||
      !currentCity ||
      currentCity.length > 100 ||
      !currentState ||
      currentState.length > 100 ||
      !currentCityState ||
      currentCityState.length > 210 ||
      !nationality ||
      nationality.length > 100 ||
      !highestQualification ||
      highestQualification.length > 150 ||
      !totalExperience ||
      totalExperience.length > 80 ||
      !currentJobTitle ||
      currentJobTitle.length > 150 ||
      !industry ||
      industry.length > 120 ||
      !preferredIndustry ||
      preferredIndustry.length > 120 ||
      !availability ||
      availability.length > 100 ||
      keySkills.length === 0 ||
      payload?.consentConfirmed !== true
    ) {
      return {
        success: false,
        error: "Please complete all required registration fields and consent.",
      };
    }

    const adminSupabase = createAdminClient();
    const rawResumePath = String(payload?.resumePath ?? "").trim();
    const rawResumeSignature = String(
      payload?.resumeUploadSignature ?? ""
    ).trim();

    let verifiedResumePath: string | null = null;
    let verifiedResumeFileName: string | null = null;

    if (rawResumePath) {
      if (
        !isValidResumePath(rawResumePath) ||
        !verifyResumePathSignature(rawResumePath, rawResumeSignature)
      ) {
        return {
          success: false,
          error:
            "Resume upload verification failed. Please re-upload your resume and try again.",
          resumeRemoved: true,
        };
      }

      const { data: fileInfo, error: infoError } = await adminSupabase.storage
        .from(DOCUMENTS_BUCKET)
        .info(rawResumePath);

      if (infoError || !fileInfo) {
        console.error(
          "[submitCandidateRegistrationAction] Uploaded resume info check failed:",
          infoError
        );
        return {
          success: false,
          error:
            "Your uploaded resume could not be verified in storage. Please attach your resume again.",
          resumeRemoved: true,
        };
      }

      const storedSize =
        typeof fileInfo.size === "number"
          ? fileInfo.size
          : typeof fileInfo.metadata?.size === "number"
            ? fileInfo.metadata.size
            : typeof fileInfo.metadata?.contentLength === "number"
              ? fileInfo.metadata.contentLength
              : null;

      const storedMime = normalizeMimeType(
        fileInfo.contentType ?? fileInfo.metadata?.mimetype
      );

      if (
        storedSize === null ||
        storedSize <= 0 ||
        storedSize > MAX_RESUME_BYTES ||
        !ALLOWED_MIME_TYPES.has(storedMime)
      ) {
        await removeUncommittedResumeSafely(adminSupabase, rawResumePath);
        return {
          success: false,
          error:
            "Uploaded resume must be a valid PDF, DOC, or DOCX file up to 5 MB.",
          resumeRemoved: true,
        };
      }

      verifiedResumePath = rawResumePath;
      verifiedResumeFileName =
        String(payload?.resumeFileName ?? "").trim().slice(0, 255) ||
        rawResumePath.split("/").pop() ||
        null;
    }

    const { data: existingCandidate, error: lookupError } =
      await findCandidateByNormalizedEmail(adminSupabase, normalizedEmail);

    if (lookupError) {
      console.error(
        "[submitCandidateRegistrationAction] Candidate lookup error:",
        lookupError
      );
      const resumeRemoved = verifiedResumePath
        ? await removeUncommittedResumeSafely(adminSupabase, verifiedResumePath)
        : false;
      return {
        success: false,
        error: "Unable to submit registration right now. Please try again.",
        ...(resumeRemoved ? { resumeRemoved: true } : {}),
      };
    }

    if (existingCandidate) {
      const resumeRemoved = verifiedResumePath
        ? await removeUncommittedResumeSafely(adminSupabase, verifiedResumePath)
        : false;
      return {
        success: false,
        error: "A candidate profile with this email is already registered.",
        ...(resumeRemoved ? { resumeRemoved: true } : {}),
      };
    }

    const record = {
      full_name: fullName,
      email: normalizedEmail,
      phone,
      current_city: currentCity,
      current_state: currentState,
      current_city_state: currentCityState,
      nationality,
      highest_qualification: highestQualification,
      total_experience: totalExperience,
      current_job_title: currentJobTitle,
      industry,
      key_skills: keySkills,
      preferred_industry: preferredIndustry,
      availability,
      resume_file_name: verifiedResumePath ? verifiedResumeFileName : null,
      resume_url: verifiedResumePath,
      consent_confirmed: true,
      updated_at: new Date().toISOString(),
    };

    const { error: writeError } = await adminSupabase
      .from("candidates")
      .insert(record);

    if (writeError) {
      const resumeRemoved = verifiedResumePath
        ? await removeUncommittedResumeSafely(adminSupabase, verifiedResumePath)
        : false;

      if (writeError.code === "23505") {
        return {
          success: false,
          error: "A candidate profile with this email is already registered.",
          ...(resumeRemoved ? { resumeRemoved: true } : {}),
        };
      }

      console.error(
        "[submitCandidateRegistrationAction] Supabase write error:",
        writeError
      );
      return {
        success: false,
        error: "Unable to submit registration right now. Please try again.",
        ...(resumeRemoved ? { resumeRemoved: true } : {}),
      };
    }

    revalidatePath("/admin", "layout");
    return { success: true };
  } catch (err) {
    console.error("[submitCandidateRegistrationAction] Unexpected error:", err);
    return {
      success: false,
      error: "Unable to submit registration right now. Please try again.",
    };
  }
}

/**
 * Validates employer hiring requisition fields, enforces honeypot + per-IP rate limits,
 * verifies any uploaded JD document in private storage, inserts a new requisition into
 * `public.recruiter_requests`, and revalidates admin routes.
 */
export async function submitRecruiterRequestAction(
  payload: RecruiterRequestPayload
): Promise<PublicFormResult> {
  try {
    if (String(payload?.honeypot ?? "").trim().length > 0) {
      return {
        success: false,
        error: "Unable to submit requisition right now. Please try again.",
      };
    }

    const clientIp = await getClientIp();
    const rate = checkRateLimit(
      `recruiter-request:${clientIp}`,
      RECRUITER_RATE_LIMIT
    );
    if (!rate.allowed) {
      return {
        success: false,
        error:
          "Too many requisition submissions. Please wait a few minutes and try again.",
      };
    }

    const companyName = String(payload?.companyName ?? "").trim();
    const contactPerson = String(payload?.contactPerson ?? "").trim();
    const businessEmail = String(payload?.businessEmail ?? "")
      .trim()
      .toLowerCase();
    const phone = String(payload?.phone ?? "").trim();
    const phoneDigits = phone.replace(/\D/g, "");
    const rawWebsiteUrl = String(payload?.websiteUrl ?? "").trim();
    let websiteUrl: string | null = null;
    if (rawWebsiteUrl) {
      if (rawWebsiteUrl.length > 500) {
        return {
          success: false,
          error: "Company website URL must be 500 characters or fewer.",
        };
      }
      const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawWebsiteUrl)
        ? rawWebsiteUrl
        : `https://${rawWebsiteUrl}`;
      try {
        const parsedUrl = new URL(withScheme);
        if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
          return {
            success: false,
            error: "Please enter a valid http:// or https:// company website URL.",
          };
        }
        websiteUrl = parsedUrl.href;
      } catch {
        return {
          success: false,
          error: "Please enter a valid company website URL.",
        };
      }
    }
    const jobTitle = String(payload?.jobTitle ?? "").trim();
    const parsedOpenings = Math.floor(Number(payload?.openingsCount));
    const industry = String(payload?.industry ?? "").trim();
    const location = String(payload?.location ?? "").trim();
    const workMode = String(payload?.workMode ?? "").trim();
    const experienceRange = String(payload?.experienceRange ?? "").trim();
    const educationQualification = String(payload?.educationQualification ?? "").trim();
    const budgetRange = String(payload?.budgetRange ?? "").trim() || null;
    const mandatorySkills = normalizeKeySkills(payload?.mandatorySkills);
    const hiringTimeline = String(payload?.hiringTimeline ?? "").trim();
    const jobDescription = String(payload?.jobDescription ?? "").trim();

    const VALID_WORK_MODES = ["On-site", "Hybrid", "Remote"];
    const VALID_EXPERIENCE_RANGES = [
      "Fresher (0 Years)", "1–3 Years", "3–5 Years", "5–8 Years", "8+ Years",
    ];

    if (
      companyName.length < 2 ||
      companyName.length > 150 ||
      contactPerson.length < 2 ||
      contactPerson.length > 120 ||
      !EMAIL_RE.test(businessEmail) ||
      businessEmail.length > 254 ||
      phoneDigits.length < 10 ||
      phone.length > 40 ||
      jobTitle.length < 2 ||
      jobTitle.length > 150 ||
      !Number.isFinite(parsedOpenings) ||
      parsedOpenings < 1 ||
      parsedOpenings > 10000 ||
      !industry ||
      industry.length > 120 ||
      location.length < 2 ||
      location.length > 150 ||
      !VALID_WORK_MODES.includes(workMode) ||
      !VALID_EXPERIENCE_RANGES.includes(experienceRange) ||
      !educationQualification ||
      educationQualification.length > 150 ||
      mandatorySkills.length === 0 ||
      !hiringTimeline ||
      hiringTimeline.length > 100 ||
      payload?.consentConfirmed !== true
    ) {
      return {
        success: false,
        error: "Please complete all required requisition fields accurately.",
      };
    }

    if (jobDescription.length < 10 || jobDescription.length > 5000) {
      return {
        success: false,
        error:
          "Please share at least 10 characters describing key skills and role requirements.",
      };
    }

    // Verify optional JD file upload
    const adminSupabase = createAdminClient();
    let verifiedJdFileName: string | null = null;
    let verifiedJdFileUrl: string | null = null;

    const rawJdPath = String(payload?.jdFilePath ?? "").trim();
    const rawJdSignature = String(payload?.jdFileSignature ?? "").trim();

    if (rawJdPath) {
      if (
        !isValidJdPath(rawJdPath) ||
        !verifyJdPathSignature(rawJdPath, rawJdSignature)
      ) {
        return {
          success: false,
          error: "JD upload verification failed. Please re-upload the document and try again.",
        };
      }

      const { data: fileInfo, error: infoError } = await adminSupabase.storage
        .from(DOCUMENTS_BUCKET)
        .info(rawJdPath);

      if (infoError || !fileInfo) {
        console.error(
          "[submitRecruiterRequestAction] JD file info check failed:",
          infoError
        );
        return {
          success: false,
          error: "Your uploaded JD could not be verified in storage. Please attach it again.",
        };
      }

      const storedSize =
        typeof fileInfo.size === "number"
          ? fileInfo.size
          : typeof fileInfo.metadata?.size === "number"
            ? fileInfo.metadata.size
            : typeof fileInfo.metadata?.contentLength === "number"
              ? fileInfo.metadata.contentLength
              : null;

      const storedMime = normalizeMimeType(
        fileInfo.contentType ?? fileInfo.metadata?.mimetype
      );

      if (
        storedSize === null ||
        storedSize <= 0 ||
        storedSize > MAX_RESUME_BYTES ||
        !ALLOWED_MIME_TYPES.has(storedMime)
      ) {
        const jdRemoved = await removeUncommittedJdSafely(
          adminSupabase,
          rawJdPath
        );
        return {
          success: false,
          error: "Uploaded JD must be a valid PDF, DOC, or DOCX file up to 5 MB.",
          ...(jdRemoved ? { jdRemoved: true } : {}),
        };
      }

      verifiedJdFileUrl = rawJdPath;
      verifiedJdFileName =
        String(payload?.jdFileName ?? "").trim().slice(0, 255) ||
        rawJdPath.split("/").pop() ||
        null;
    }

    const record = {
      company_name: companyName,
      contact_person: contactPerson,
      business_email: businessEmail,
      phone,
      website_url: websiteUrl,
      job_title: jobTitle,
      industry,
      openings_count: String(parsedOpenings),
      work_mode: workMode,
      location,
      experience_range: experienceRange,
      budget_range: budgetRange,
      mandatory_skills: mandatorySkills,
      education_qualification: educationQualification,
      job_description: jobDescription,
      jd_file_name: verifiedJdFileName,
      jd_file_url: verifiedJdFileUrl,
      hiring_timeline: hiringTimeline,
      consent_confirmed: true,
      status: "New",
      updated_at: new Date().toISOString(),
    };

    const { error: writeError } = await adminSupabase
      .from("recruiter_requests")
      .insert(record);

    if (writeError) {
      const jdRemoved = verifiedJdFileUrl
        ? await removeUncommittedJdSafely(adminSupabase, verifiedJdFileUrl)
        : false;
      console.error(
        "[submitRecruiterRequestAction] Supabase write error:",
        writeError
      );
      return {
        success: false,
        error: "Unable to submit requisition right now. Please try again.",
        ...(jdRemoved ? { jdRemoved: true } : {}),
      };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/recruiters");
    revalidatePath("/admin", "layout");
    return { success: true };
  } catch (err) {
    console.error("[submitRecruiterRequestAction] Unexpected error:", err);
    return {
      success: false,
      error: "Unable to submit requisition right now. Please try again.",
    };
  }
}
