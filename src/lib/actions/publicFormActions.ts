"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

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
  resumeUrl?: string | null;
  consentConfirmed: boolean;
}

export type PublicFormResult =
  | { success: true }
  | { success: false; error: string };

function normalizeKeySkills(skills: unknown): string[] {
  if (!Array.isArray(skills)) return [];
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const item of skills) {
    const trimmed = String(item ?? "").trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    cleaned.push(trimmed);
  }

  return cleaned;
}

export async function submitCandidateRegistrationAction(
  payload: CandidateRegistrationPayload
): Promise<PublicFormResult> {
  const fullName = String(payload.fullName ?? "").trim();
  const email = String(payload.email ?? "").trim();
  const phone = String(payload.phone ?? "").trim();
  const currentCityState = String(payload.currentCityState ?? "").trim();
  const nationality = String(payload.nationality ?? "").trim();
  const highestQualification = String(payload.highestQualification ?? "").trim();
  const totalExperience = String(payload.totalExperience ?? "").trim();
  const currentJobTitle = String(payload.currentJobTitle ?? "").trim();
  const industry = String(payload.industry ?? "").trim();
  const preferredIndustry = String(payload.preferredIndustry ?? "").trim();
  const availability = String(payload.availability ?? "").trim();
  const keySkills = normalizeKeySkills(payload.keySkills);

  if (
    fullName.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    phone.replace(/\D/g, "").length < 10 ||
    !currentCityState ||
    !nationality ||
    !highestQualification ||
    !totalExperience ||
    !currentJobTitle ||
    !industry ||
    !preferredIndustry ||
    !availability ||
    keySkills.length === 0 ||
    payload.consentConfirmed !== true
  ) {
    return {
      success: false,
      error: "Please complete all required registration fields and consent.",
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.from("candidates").insert({
    full_name: fullName,
    email,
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
    resume_file_name: payload.resumeFileName?.trim() || null,
    resume_url: payload.resumeUrl?.trim() || null,
    consent_confirmed: true,
  });

  if (error) {
    console.error(
      "[submitCandidateRegistrationAction] Supabase insert error:",
      error
    );
    return {
      success: false,
      error: "Unable to submit registration right now. Please try again.",
    };
  }

  revalidatePath("/admin", "layout");
  return { success: true };
}
