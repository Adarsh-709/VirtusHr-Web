"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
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
  currentCityState: string;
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

export type PublicFormResult =
  | { success: true }
  | { success: false; error: string; resumeRemoved?: boolean };

const DOCUMENTS_BUCKET = "documents";
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(["pdf", "doc", "docx"]);
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const RESUME_PATH_RE = /^resumes\/\d+-[0-9a-f-]+-[a-zA-Z0-9._-]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const UPLOAD_URL_RATE_LIMIT = { limit: 10, windowMs: 15 * 60 * 1000 };
const CLEANUP_RATE_LIMIT = { limit: 20, windowMs: 15 * 60 * 1000 };
const REGISTRATION_RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };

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

function getSigningSecret(): string {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!secret) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY environment variable for resume signature."
    );
  }
  return secret;
}

function signResumePath(path: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(`resume-upload:${path}`)
    .digest("hex");
}

function verifyResumePathSignature(path: string, signature: string): boolean {
  if (
    typeof path !== "string" ||
    typeof signature !== "string" ||
    !/^[0-9a-f]{64}$/i.test(signature.trim())
  ) {
    return false;
  }

  const expected = Buffer.from(signResumePath(path), "hex");
  const provided = Buffer.from(signature.trim(), "hex");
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
    const trimmed = String(item ?? "").trim().slice(0, 80);
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    cleaned.push(trimmed);
    if (cleaned.length >= 50) break;
  }

  return cleaned;
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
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

/**
 * Deletes an unsubmitted resume from the private `documents` bucket after
 * validating path shape and timing-safe HMAC signature.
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
    const removed = await removeStorageObjectSafely(adminSupabase, resumePath);
    return { success: removed };
  } catch (err) {
    console.error("[removePendingResumeAction] Unexpected error:", err);
    return { success: false };
  }
}

interface ExistingCandidateRow {
  id: string;
  resume_url: string | null;
  resume_file_name: string | null;
}

async function findCandidateByNormalizedEmail(
  adminSupabase: ReturnType<typeof createAdminClient>,
  normalizedEmail: string
): Promise<{ data: ExistingCandidateRow | null; error: unknown }> {
  const { data, error } = await adminSupabase
    .from("candidates")
    .select("id, resume_url, resume_file_name")
    .ilike("email", escapeLikePattern(normalizedEmail))
    .limit(1)
    .maybeSingle<ExistingCandidateRow>();

  return { data: data ?? null, error };
}

/**
 * Validates candidate registration inputs, enforces honeypot + per-IP rate limits,
 * verifies any uploaded resume object in private storage, and upserts the candidate
 * profile keyed on normalized lowercase email.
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

    const fullName = String(payload?.fullName ?? "").trim();
    const normalizedEmail = String(payload?.email ?? "").trim().toLowerCase();
    const phone = String(payload?.phone ?? "").trim();
    const currentCityState = String(payload?.currentCityState ?? "").trim();
    const nationality = String(payload?.nationality ?? "").trim();
    const highestQualification = String(
      payload?.highestQualification ?? ""
    ).trim();
    const totalExperience = String(payload?.totalExperience ?? "").trim();
    const currentJobTitle = String(payload?.currentJobTitle ?? "").trim();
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
      !currentCityState ||
      currentCityState.length > 150 ||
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
        await removeStorageObjectSafely(adminSupabase, rawResumePath);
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
        ? await removeStorageObjectSafely(adminSupabase, verifiedResumePath)
        : false;
      return {
        success: false,
        error: "Unable to submit registration right now. Please try again.",
        ...(resumeRemoved ? { resumeRemoved: true } : {}),
      };
    }

    const preservedResumePath =
      existingCandidate?.resume_url &&
      isValidResumePath(existingCandidate.resume_url)
        ? existingCandidate.resume_url
        : null;

    const nextResumePath = verifiedResumePath ?? preservedResumePath;
    const nextResumeFileName = verifiedResumePath
      ? verifiedResumeFileName
      : preservedResumePath
        ? existingCandidate?.resume_file_name ?? null
        : null;

    const record = {
      full_name: fullName,
      email: normalizedEmail,
      phone,
      current_city_state: currentCityState,
      nationality,
      highest_qualification: highestQualification,
      total_experience: totalExperience,
      current_job_title: currentJobTitle,
      industry,
      key_skills: keySkills,
      preferred_industry: preferredIndustry,
      availability,
      resume_file_name: nextResumeFileName,
      resume_url: nextResumePath,
      consent_confirmed: true,
      updated_at: new Date().toISOString(),
    };

    let writeError: { code?: string; message?: string } | null = null;
    let previousSupersededResume: string | null = null;

    if (existingCandidate) {
      if (
        verifiedResumePath &&
        existingCandidate.resume_url &&
        existingCandidate.resume_url !== verifiedResumePath &&
        isValidResumePath(existingCandidate.resume_url)
      ) {
        previousSupersededResume = existingCandidate.resume_url;
      }

      const { error } = await adminSupabase
        .from("candidates")
        .update(record)
        .eq("id", existingCandidate.id);
      writeError = error;
    } else {
      const { error } = await adminSupabase.from("candidates").insert(record);

      if (error?.code === "23505") {
        // Concurrent submission created the same lower(email) row first; retry as update.
        const { data: racedCandidate, error: raceLookupError } =
          await findCandidateByNormalizedEmail(adminSupabase, normalizedEmail);

        if (raceLookupError || !racedCandidate) {
          writeError = error;
        } else {
          if (
            verifiedResumePath &&
            racedCandidate.resume_url &&
            racedCandidate.resume_url !== verifiedResumePath &&
            isValidResumePath(racedCandidate.resume_url)
          ) {
            previousSupersededResume = racedCandidate.resume_url;
          }

          const racedPreservedPath =
            racedCandidate.resume_url &&
            isValidResumePath(racedCandidate.resume_url)
              ? racedCandidate.resume_url
              : null;

          const { error: retryUpdateError } = await adminSupabase
            .from("candidates")
            .update({
              ...record,
              resume_url: verifiedResumePath ?? racedPreservedPath,
              resume_file_name: verifiedResumePath
                ? verifiedResumeFileName
                : racedPreservedPath
                  ? racedCandidate.resume_file_name ?? null
                  : null,
            })
            .eq("id", racedCandidate.id);
          writeError = retryUpdateError;
        }
      } else {
        writeError = error;
      }
    }

    if (writeError) {
      console.error(
        "[submitCandidateRegistrationAction] Supabase write error:",
        writeError
      );
      const shouldRemoveUploaded =
        Boolean(verifiedResumePath) &&
        verifiedResumePath !== existingCandidate?.resume_url;
      const resumeRemoved =
        shouldRemoveUploaded && verifiedResumePath
          ? await removeStorageObjectSafely(adminSupabase, verifiedResumePath)
          : false;

      return {
        success: false,
        error: "Unable to submit registration right now. Please try again.",
        ...(resumeRemoved ? { resumeRemoved: true } : {}),
      };
    }

    if (previousSupersededResume) {
      await removeStorageObjectSafely(adminSupabase, previousSupersededResume);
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
