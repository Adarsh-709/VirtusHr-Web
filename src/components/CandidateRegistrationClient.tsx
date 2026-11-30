"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import CandidateCommitmentSections from "@/components/CandidateCommitmentSections";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ResumeModal from "@/components/ResumeModal";
import ScrollProgressIndicator from "@/components/ScrollProgressIndicator";
import {
  createResumeUploadUrlAction,
  removePendingResumeAction,
  submitCandidateRegistrationAction,
} from "@/lib/actions/publicFormActions";
import {
  INDIAN_STATES_AND_UTS,
  normalizeEmail,
  normalizeJobTitle,
  normalizeSkillLabel,
  normalizeTitleCase,
} from "@/lib/formatters/candidateText";
import { createClient } from "@/lib/supabase/client";

type ExperienceType = "experienced" | "fresher";

const EXPERIENCE_OPTIONS = [
  "< 1 Year",
  "1–3 Years",
  "3–5 Years",
  "5–8 Years",
  "8–12 Years",
  "12+ Years",
] as const;

const INDUSTRY_OPTIONS = [
  "Information Technology",
  "Banking & Finance",
  "Healthcare & Pharma",
  "Manufacturing & Engineering",
  "Retail & E-Commerce",
  "Consulting & HR",
  "Logistics & Supply Chain",
  "Telecom & Media",
  "Education",
  "Other",
] as const;

const PREFERRED_INDUSTRY_OPTIONS = [
  ...INDUSTRY_OPTIONS,
  "Open to Any Industry",
] as const;

const BASE_AVAILABILITY_OPTIONS = [
  { value: "Immediate", hint: "Ready to join right away" },
  { value: "15 Days Notice", hint: "Short buyout or 2-week transition" },
  { value: "30 Days Notice", hint: "Standard 1-month notice period" },
  { value: "60 Days Notice", hint: "Extended corporate transition" },
  { value: "90 Days Notice", hint: "Long-cycle executive notice" },
] as const;

const FRESHER_AVAILABILITY_OPTION = {
  value: "Available After Graduation",
  hint: "Final-year student completing degree",
} as const;

const WIZARD_STEPS = [
  {
    id: 1,
    label: "Personal Details",
    shortLabel: "Personal",
    subtitle: "Contact info & location",
    helper: "Tell us who you are and where you're currently based.",
  },
  {
    id: 2,
    label: "Professional Profile",
    shortLabel: "Professional",
    subtitle: "Role, education & skills",
    helper: "Select your career stage, background, qualification, and core skills.",
  },
  {
    id: 3,
    label: "Job Preferences",
    shortLabel: "Preferences",
    subtitle: "Target industry & availability",
    helper: "Let us know your target sector and joining availability.",
  },
  {
    id: 4,
    label: "Resume & Consent",
    shortLabel: "Resume",
    subtitle: "Upload CV & confirm privacy",
    helper: "Attach your latest CV and confirm recruitment consent.",
  },
] as const;

const TRUST_CHIPS = [
  { label: "100% Confidential", Icon: ShieldCheck },
  { label: "Takes ~2 Mins", Icon: Clock },
  { label: "Pan-India Roles", Icon: MapPin },
] as const;

const PROGRESS_META: Record<number, { pct: number; caption: string }> = {
  1: { pct: 25, caption: "25% Complete" },
  2: { pct: 50, caption: "50% Complete" },
  3: { pct: 75, caption: "75% Complete" },
  4: { pct: 100, caption: "Final Step" },
};

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(["pdf", "doc", "docx"]);
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

function isSupportedResumeFile(file: File): { valid: boolean; message?: string } {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (
    !ALLOWED_EXTENSIONS.has(ext) ||
    (file.type && !ALLOWED_MIME_TYPES.has(file.type))
  ) {
    return {
      valid: false,
      message: "Please upload a PDF, DOC, or DOCX document.",
    };
  }
  if (file.size > MAX_RESUME_BYTES) {
    return {
      valid: false,
      message: "File exceeds the 5 MB size limit.",
    };
  }
  return { valid: true };
}

const EXTENSION_MIME_MAP: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

function resolveResumeContentType(file: File): string {
  if (file.type) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_MIME_MAP[ext] ?? "";
}

interface UploadedResume {
  file: File;
  path: string;
  signature: string;
}

type LocationScope = "india" | "outside";

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  locationScope: LocationScope;
  currentCity: string;
  currentState: string;
  nationality: string;
  experienceType: ExperienceType;
  currentJobTitle: string;
  highestQualification: string;
  totalExperience: string;
  industry: string;
  keySkills: string[];
  preferredIndustry: string;
  availability: string;
  resumeFile: File | null;
  consentConfirmed: boolean;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

const FIELD_ELEMENT_IDS: Partial<Record<keyof FormState, string>> = {
  fullName: "reg-fullName",
  email: "reg-email",
  phone: "reg-phone",
  currentCity: "reg-city",
  currentState: "reg-state",
  nationality: "reg-nationality",
  currentJobTitle: "reg-jobTitle",
  highestQualification: "reg-qualification",
  totalExperience: "reg-experience",
  industry: "reg-industry",
  keySkills: "reg-skills",
  preferredIndustry: "reg-prefIndustry",
  availability: "reg-availability",
  resumeFile: "reg-resume",
  consentConfirmed: "reg-consent",
};

const INITIAL_FORM_STATE: FormState = {
  fullName: "",
  email: "",
  phone: "",
  locationScope: "india",
  currentCity: "",
  currentState: "",
  nationality: "",
  experienceType: "experienced",
  currentJobTitle: "",
  highestQualification: "",
  totalExperience: "",
  industry: "",
  keySkills: [],
  preferredIndustry: "",
  availability: "",
  resumeFile: null,
  consentConfirmed: false,
};

function getStepErrors(
  targetStep: number,
  form: FormState,
  skills: string[] = form.keySkills
): FieldErrors {
  const nextErrors: FieldErrors = {};

  if (targetStep === 1) {
    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    const digitsOnly = form.phone.replace(/\D/g, "");
    if (digitsOnly.length < 10) {
      nextErrors.phone = "Please enter a valid 10-digit phone number.";
    }
    if (!form.currentCity.trim()) {
      nextErrors.currentCity = "Please enter your current city.";
    }
    if (!form.currentState.trim()) {
      nextErrors.currentState =
        form.locationScope === "india"
          ? "Please select your state or union territory."
          : "Please enter your country or region.";
    }
    if (!form.nationality.trim()) {
      nextErrors.nationality = "Please enter your nationality.";
    }
  }

  if (targetStep === 2) {
    if (!form.currentJobTitle.trim()) {
      nextErrors.currentJobTitle =
        form.experienceType === "fresher"
          ? "Please enter your target job role."
          : "Please enter your current or last job title.";
    }
    if (!form.highestQualification.trim()) {
      nextErrors.highestQualification =
        "Please enter your highest qualification.";
    }
    if (form.experienceType === "experienced") {
      if (!form.totalExperience) {
        nextErrors.totalExperience =
          "Please select your total work experience.";
      }
      if (!form.industry) {
        nextErrors.industry = "Please select your current or last industry.";
      }
    }
    if (skills.length === 0) {
      nextErrors.keySkills = "Please add at least one key skill.";
    }
  }

  if (targetStep === 3) {
    if (!form.preferredIndustry) {
      nextErrors.preferredIndustry = "Please select a preferred industry.";
    }
    if (!form.availability) {
      nextErrors.availability = "Please select your availability.";
    }
  }

  if (targetStep === 4) {
    if (form.resumeFile) {
      const validation = isSupportedResumeFile(form.resumeFile);
      if (!validation.valid) {
        nextErrors.resumeFile =
          validation.message ?? "Please upload a PDF, DOC, or DOCX document.";
      }
    }
    if (!form.consentConfirmed) {
      nextErrors.consentConfirmed =
        "Please confirm recruitment consent before submitting.";
    }
  }

  return nextErrors;
}

function findFirstInvalidStep(
  maxStep: number,
  form: FormState,
  skills: string[] = form.keySkills
): { step: number; errors: FieldErrors } | null {
  for (let s = 1; s <= maxStep; s += 1) {
    const stepErrors = getStepErrors(s, form, skills);
    if (Object.keys(stepErrors).length > 0) {
      return { step: s, errors: stepErrors };
    }
  }
  return null;
}

const inputBaseClass =
  "w-full rounded-xl border border-[#DCE0EC] bg-[#FAFBFD] focus:bg-white px-[16px] py-[12px] text-[14px] text-[#161822] placeholder:text-[#9AA0B5] focus:border-[#4B4AEF] focus:ring-4 focus:ring-[#4B4AEF]/10 outline-none transition-all";

const inputErrorClass =
  "w-full rounded-xl border border-red-400 bg-white px-[16px] py-[12px] text-[14px] text-[#161822] placeholder:text-[#9AA0B5] focus:border-red-500 focus:ring-4 focus:ring-red-100 outline-none transition-all";

const labelClass = "block text-[13px] font-semibold text-[#2E334D] mb-[8px]";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export default function CandidateRegistrationClient() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeRole, setResumeRole] = useState("General Candidate Registration");

  const footerRef = useRef<HTMLElement>(null);
  const footerRevealRef = useRef<HTMLDivElement>(null);
  const [footerHeight, setFooterHeight] = useState(0);

  const [step, setStep] = useState<number>(1);
  const [highestVisitedStep, setHighestVisitedStep] = useState<number>(1);
  const [form, setForm] = useState<FormState>(INITIAL_FORM_STATE);
  const [skillInput, setSkillInput] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [stepNotice, setStepNotice] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadedResume, setUploadedResume] = useState<UploadedResume | null>(
    null
  );
  const [honeypot, setHoneypot] = useState("");
  const [submitStage, setSubmitStage] = useState<
    "idle" | "uploading" | "saving"
  >("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const isSubmitting = submitStage !== "idle";

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stepNoticeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return;

    const updateHeight = () => {
      const nextHeight = footerEl.offsetHeight;
      setFooterHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    };

    updateHeight();

    const observer = new ResizeObserver(() => {
      updateHeight();
    });
    observer.observe(footerEl);

    return () => observer.disconnect();
  }, []);

  const openResume = (role = "General Candidate Registration") => {
    setResumeRole(role);
    setResumeOpen(true);
  };

  const cleanupPendingResume = (pending: UploadedResume | null) => {
    if (!pending) return;
    void removePendingResumeAction({
      resumePath: pending.path,
      resumeUploadSignature: pending.signature,
    }).catch((err) => {
      console.error(
        "[CandidateRegistration] Failed to remove pending resume:",
        err
      );
    });
  };

  const focusFirstErrorField = (fieldErrors: FieldErrors) => {
    requestAnimationFrame(() => {
      const firstErrorKey = (
        Object.keys(fieldErrors) as Array<keyof FormState>
      ).find((key) => Boolean(fieldErrors[key] && FIELD_ELEMENT_IDS[key]));
      const targetId = firstErrorKey
        ? FIELD_ELEMENT_IDS[firstErrorKey]
        : undefined;
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl instanceof HTMLElement) {
        targetEl.focus({ preventScroll: false });
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (stepNoticeRef.current) {
        stepNoticeRef.current.focus({ preventScroll: false });
        stepNoticeRef.current.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }
    });
  };

  const clearError = (field: keyof FormState) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleExperienceTypeChange = (nextType: ExperienceType) => {
    if (form.experienceType === nextType) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next.totalExperience;
      delete next.industry;
      delete next.currentJobTitle;
      return next;
    });

    setForm((prev) => ({
      ...prev,
      experienceType: nextType,
      totalExperience:
        nextType === "fresher" ? "Fresher (0 Years)" : "",
      industry: nextType === "fresher" ? "Fresher / Entry-Level" : "",
      availability:
        nextType === "experienced" &&
        prev.availability === FRESHER_AVAILABILITY_OPTION.value
          ? ""
          : prev.availability,
    }));
  };

  const commitSkillTokens = (raw: string, baseSkills: string[]): string[] => {
    const tokens = raw
      .split(",")
      .map((s) => normalizeSkillLabel(s))
      .filter(Boolean);
    if (tokens.length === 0) return baseSkills;

    const existingLower = new Set(baseSkills.map((s) => s.toLowerCase()));
    const merged = [...baseSkills];
    for (const token of tokens) {
      if (!existingLower.has(token.toLowerCase())) {
        existingLower.add(token.toLowerCase());
        merged.push(token);
      }
    }
    return merged;
  };

  const addSkillsFromInput = (rawValue: string) => {
    const nextSkills = commitSkillTokens(rawValue, form.keySkills);
    if (nextSkills.length !== form.keySkills.length) {
      setForm((prev) => ({ ...prev, keySkills: nextSkills }));
      clearError("keySkills");
    }
    setSkillInput("");
  };

  const removeSkill = (skillToRemove: string) => {
    setForm((prev) => ({
      ...prev,
      keySkills: prev.keySkills.filter((s) => s !== skillToRemove),
    }));
  };

  const validateAndAttachResume = (file: File | null) => {
    if (isSubmitting || !file) return;
    const validation = isSupportedResumeFile(file);
    if (!validation.valid) {
      setErrors((prev) => ({
        ...prev,
        resumeFile: validation.message,
      }));
      return;
    }
    if (uploadedResume && uploadedResume.file !== file) {
      cleanupPendingResume(uploadedResume);
      setUploadedResume(null);
    }
    clearError("resumeFile");
    setSubmitError(null);
    setForm((prev) => ({ ...prev, resumeFile: file }));
  };

  const handleRemoveResume = () => {
    if (isSubmitting) return;
    if (uploadedResume) {
      cleanupPendingResume(uploadedResume);
      setUploadedResume(null);
    }
    setForm((prev) => ({
      ...prev,
      resumeFile: null,
    }));
    clearError("resumeFile");
    setSubmitError(null);
  };

  const handleNext = async () => {
    if (isSubmitting) return;

    let skillsForValidation = form.keySkills;
    if (step === 2 && skillInput.trim()) {
      skillsForValidation = commitSkillTokens(skillInput, form.keySkills);
      setForm((prev) => ({ ...prev, keySkills: skillsForValidation }));
      setSkillInput("");
    }

    if (step < 4) {
      const invalid = findFirstInvalidStep(step, form, skillsForValidation);
      if (invalid) {
        setErrors(invalid.errors);
        setSubmitError(null);
        if (invalid.step !== step) {
          const invalidMeta =
            WIZARD_STEPS.find((s) => s.id === invalid.step) ?? WIZARD_STEPS[0];
          setStep(invalid.step);
          setStepNotice(
            `Please complete Step ${invalid.step} (${invalidMeta.label}) before continuing.`
          );
        }
        focusFirstErrorField(invalid.errors);
        return;
      }

      const nextStep = step + 1;
      setStep(nextStep);
      setHighestVisitedStep((prev) => Math.max(prev, nextStep));
      setErrors({});
      setStepNotice(null);
      setSubmitError(null);
      return;
    }

    const invalid = findFirstInvalidStep(4, form, skillsForValidation);
    if (invalid) {
      setErrors(invalid.errors);
      setSubmitError(null);
      if (invalid.step !== 4) {
        const invalidMeta =
          WIZARD_STEPS.find((s) => s.id === invalid.step) ?? WIZARD_STEPS[0];
        setStep(invalid.step);
        setStepNotice(
          `Please complete Step ${invalid.step} (${invalidMeta.label}) before submitting your profile.`
        );
      } else {
        setStepNotice(null);
      }
      focusFirstErrorField(invalid.errors);
      return;
    }

    setStepNotice(null);
    setSubmitError(null);

    try {
      let resumeFileName: string | null = null;
      let resumePath: string | null = null;
      let resumeUploadSignature: string | null = null;

      if (form.resumeFile) {
        const validation = isSupportedResumeFile(form.resumeFile);
        if (!validation.valid) {
          setSubmitError(
            validation.message ?? "Invalid resume file selected."
          );
          return;
        }

        if (uploadedResume && uploadedResume.file === form.resumeFile) {
          resumeFileName = form.resumeFile.name;
          resumePath = uploadedResume.path;
          resumeUploadSignature = uploadedResume.signature;
        } else {
          if (uploadedResume) {
            cleanupPendingResume(uploadedResume);
            setUploadedResume(null);
          }

          setSubmitStage("uploading");
          const fileType = resolveResumeContentType(form.resumeFile);
          const uploadRes = await createResumeUploadUrlAction({
            fileName: form.resumeFile.name,
            fileSize: form.resumeFile.size,
            fileType,
          });

          if (!uploadRes.success) {
            setSubmitError(
              uploadRes.error ||
                "Unable to upload your resume file. Please verify the file and try again."
            );
            return;
          }

          const uploadFile =
            !form.resumeFile.type && fileType
              ? new File([form.resumeFile], form.resumeFile.name, {
                  type: fileType,
                })
              : form.resumeFile;

          const supabase = createClient();
          const { error: uploadError } = await supabase.storage
            .from("documents")
            .uploadToSignedUrl(
              uploadRes.path,
              uploadRes.token,
              uploadFile,
              fileType ? { contentType: fileType } : undefined
            );

          if (uploadError) {
            console.error(
              "[CandidateRegistration] Resume upload error:",
              uploadError.message
            );
            setSubmitError(
              "Unable to upload your resume file. Please verify the file and try again."
            );
            return;
          }

          const nextUploaded: UploadedResume = {
            file: form.resumeFile,
            path: uploadRes.path,
            signature: uploadRes.signature,
          };
          setUploadedResume(nextUploaded);

          resumeFileName = form.resumeFile.name;
          resumePath = uploadRes.path;
          resumeUploadSignature = uploadRes.signature;
        }
      } else if (uploadedResume) {
        cleanupPendingResume(uploadedResume);
        setUploadedResume(null);
      }

      setSubmitStage("saving");

      const resolvedTotalExperience =
        form.experienceType === "fresher"
          ? "Fresher (0 Years)"
          : form.totalExperience;
      const resolvedIndustry =
        form.experienceType === "fresher"
          ? "Fresher / Entry-Level"
          : form.industry;

      const normalizedCity = normalizeTitleCase(form.currentCity);
      const normalizedState =
        form.locationScope === "india"
          ? form.currentState.trim()
          : normalizeTitleCase(form.currentState);
      const normalizedFullName = normalizeTitleCase(form.fullName);
      const normalizedEmail = normalizeEmail(form.email);
      const normalizedNationality = normalizeTitleCase(form.nationality);
      const normalizedJobTitle = normalizeJobTitle(form.currentJobTitle);

      const result = await submitCandidateRegistrationAction({
        fullName: normalizedFullName,
        email: normalizedEmail,
        phone: form.phone,
        currentCity: normalizedCity,
        currentState: normalizedState,
        currentCityState:
          normalizedCity && normalizedState
            ? `${normalizedCity}, ${normalizedState}`
            : "",
        nationality: normalizedNationality,
        highestQualification: form.highestQualification,
        totalExperience: resolvedTotalExperience,
        currentJobTitle: normalizedJobTitle,
        industry: resolvedIndustry,
        keySkills: skillsForValidation,
        preferredIndustry: form.preferredIndustry,
        availability: form.availability,
        resumeFileName,
        resumePath,
        resumeUploadSignature,
        consentConfirmed: form.consentConfirmed,
        honeypot,
      });

      if (!result.success) {
        if (result.resumeRemoved) {
          setUploadedResume(null);
        }
        setSubmitError(result.error);
        return;
      }

      setUploadedResume(null);
      setSubmitError(null);
      setSubmitted(true);
    } catch (err) {
      console.error("[CandidateRegistration] Submission exception:", err);
      setSubmitError(
        "Unable to submit registration right now. Please try again."
      );
    } finally {
      setSubmitStage("idle");
    }
  };

  const handlePrevious = () => {
    if (step <= 1 || isSubmitting) return;
    setErrors({});
    setStepNotice(null);
    setSubmitError(null);
    setStep((prev) => prev - 1);
  };

  const handleJumpToStep = (targetStep: number) => {
    if (submitted || isSubmitting) return;
    if (targetStep === step) return;
    if (targetStep < 1 || targetStep > highestVisitedStep) return;

    let skillsForValidation = form.keySkills;
    if (step === 2 && targetStep > step && skillInput.trim()) {
      skillsForValidation = commitSkillTokens(skillInput, form.keySkills);
      setForm((prev) => ({ ...prev, keySkills: skillsForValidation }));
      setSkillInput("");
    }

    if (targetStep > step) {
      const invalid = findFirstInvalidStep(
        targetStep - 1,
        form,
        skillsForValidation
      );
      if (invalid) {
        const invalidMeta =
          WIZARD_STEPS.find((s) => s.id === invalid.step) ?? WIZARD_STEPS[0];
        const targetMeta =
          WIZARD_STEPS.find((s) => s.id === targetStep) ?? WIZARD_STEPS[0];
        setErrors(invalid.errors);
        setSubmitError(null);
        setStep(invalid.step);
        setStepNotice(
          `Please complete Step ${invalid.step} (${invalidMeta.label}) before continuing to ${targetMeta.label}.`
        );
        focusFirstErrorField(invalid.errors);
        return;
      }
    }

    setErrors({});
    setStepNotice(null);
    setSubmitError(null);
    setStep(targetStep);
  };

  const handleReset = () => {
    if (isSubmitting) return;
    if (uploadedResume) {
      cleanupPendingResume(uploadedResume);
      setUploadedResume(null);
    }
    setForm(INITIAL_FORM_STATE);
    setSkillInput("");
    setHoneypot("");
    setErrors({});
    setStepNotice(null);
    setSubmitStage("idle");
    setSubmitError(null);
    setStep(1);
    setHighestVisitedStep(1);
    setSubmitted(false);
  };

  const visibleStepNotice =
    Object.keys(errors).length > 0 ? stepNotice : null;

  const availabilityOptions = useMemo(
    () =>
      form.experienceType === "fresher"
        ? [...BASE_AVAILABILITY_OPTIONS, FRESHER_AVAILABILITY_OPTION]
        : [...BASE_AVAILABILITY_OPTIONS],
    [form.experienceType]
  );

  const currentStepMeta =
    WIZARD_STEPS.find((s) => s.id === step) ?? WIZARD_STEPS[0];
  const progress = PROGRESS_META[step] ?? PROGRESS_META[1];

  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <ScrollProgressIndicator />

      <main className="relative z-10 bg-[#F8F9FC]">
        {/* Editorial Hero Header */}
        <section className="relative overflow-hidden bg-[#F8F9FC] pt-[104px] sm:pt-[118px] pb-[28px]">
          {/* Subtle Airy Radial Indigo Wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(75,74,239,0.10),transparent_70%)]"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-[24px]">
              {/* Left Column */}
              <div>
                <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#4B4AEF] bg-[#EEF0FF] border border-[#4B4AEF]/15 px-[14px] py-[6px] rounded-full inline-flex items-center gap-[8px]">
                  <Sparkles className="w-[13.5px] h-[13.5px] text-[#4B4AEF]" />
                  <span>Join Our Talent Network</span>
                </span>

                <h1 className="font-heading text-[36px] sm:text-[46px] font-bold tracking-[-0.03em] leading-[1.08] text-[#111322] mt-[16px]">
                  Candidate{" "}
                  <span className="bg-[linear-gradient(135deg,#4B4AEF_0%,#7C5CFF_100%)] bg-clip-text text-transparent">
                    Registration
                  </span>
                </h1>

                <p className="text-[15.5px] text-[#525874] max-w-[600px] mt-[12px] leading-relaxed">
                  Register your profile with Virtus HR Solutions to explore
                  structured job opportunities across India.
                </p>
              </div>

              {/* Right Compact Trust Strip */}
              <div className="flex flex-wrap items-center gap-[10px] shrink-0">
                {TRUST_CHIPS.map(({ label, Icon }) => (
                  <div
                    key={label}
                    className="bg-white border border-[#E6E9F2] rounded-xl px-[16px] py-[10px] flex items-center gap-[10px] shadow-[0_2px_10px_rgba(17,19,34,0.03)] text-[13px] font-medium text-[#2E334D]"
                  >
                    <Icon
                      className="w-[16px] h-[16px] text-[#4B4AEF] shrink-0"
                      strokeWidth={2}
                    />
                    <span className="whitespace-nowrap">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width Clean Split-Panel Multi-Step Wizard */}
        <section
          aria-label="Candidate registration application wizard"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 lg:pb-12"
        >
          <div className="w-full bg-white rounded-[24px] border border-[#E5E8F2] shadow-[0_24px_70px_-24px_rgba(22,24,42,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
            {/* Left Royal-Indigo Stepper Rail */}
            <aside className="lg:col-span-4 bg-[linear-gradient(160deg,#4342EA_0%,#3432D6_55%,#2725B8_100%)] p-[32px] sm:p-[40px] text-white flex flex-col justify-between relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[110px] -left-[90px] w-[280px] h-[280px] rounded-full bg-[#7C5CFF]/25 blur-[75px]"
              />

              <div className="relative z-10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
                  4-Step Application
                </p>
                <h2 className="font-heading text-[20px] font-semibold text-white mt-[6px]">
                  Build Your Talent Profile
                </h2>

                {/* Connected Vertical Stepper */}
                <ol className="mt-[36px] space-y-[24px] relative">
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute left-[18.25px] top-[19px] bottom-[19px] w-[1.5px] bg-white/20"
                  />

                  {WIZARD_STEPS.map((item) => {
                    const isActive = !submitted && step === item.id;
                    const isCompleted = submitted || step > item.id;
                    const canClick =
                      !submitted &&
                      (isCompleted || item.id <= highestVisitedStep);

                    return (
                      <li key={item.id} className="relative">
                        <button
                          type="button"
                          disabled={!canClick || isActive}
                          onClick={() => handleJumpToStep(item.id)}
                          className={`w-full flex items-start gap-[16px] text-left group ${
                            canClick && !isActive
                              ? "cursor-pointer"
                              : "cursor-default"
                          }`}
                        >
                          <span
                            className={`relative z-10 w-[38px] h-[38px] rounded-full flex items-center justify-center text-[13.5px] shrink-0 transition-all ${
                              isActive
                                ? "bg-white text-[#3B3AE8] font-bold shadow-[0_0_0_5px_rgba(255,255,255,0.20)]"
                                : isCompleted
                                ? "bg-white/20 text-white border border-white/40 group-hover:bg-white/30"
                                : "bg-white/5 text-white/60 border border-white/25 font-medium"
                            }`}
                          >
                            {isCompleted ? (
                              <Check
                                className="w-[16px] h-[16px]"
                                strokeWidth={2.4}
                              />
                            ) : (
                              item.id
                            )}
                          </span>

                          <div className="pt-[1px] min-w-0">
                            <p
                              className={`text-[14.5px] leading-snug ${
                                isActive
                                  ? "font-semibold text-white"
                                  : isCompleted
                                  ? "font-medium text-white/95 group-hover:text-white"
                                  : "font-medium text-white/65"
                              }`}
                            >
                              {item.label}
                            </p>
                            <p
                              className={`text-[12.5px] mt-[2px] ${
                                isActive
                                  ? "text-white/85"
                                  : isCompleted
                                  ? "text-white/75"
                                  : "text-white/50"
                              }`}
                            >
                              {item.subtitle}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Bottom Confidentiality Box */}
              <div className="relative z-10 bg-white/10 border border-white/15 rounded-2xl p-[16px] mt-[32px] flex items-start gap-[10px]">
                <Lock className="w-[15px] h-[15px] text-white/85 shrink-0 mt-[2px]" />
                <p className="text-[12.5px] leading-relaxed text-white/85">
                  All information shared is kept confidential and used only for
                  recruitment purposes.
                </p>
              </div>
            </aside>

            {/* Right Spacious Form Panel */}
            <div className="lg:col-span-8 bg-white flex flex-col justify-between">
              {submitted ? (
                /* In-Card Confirmation Preview */
                <div className="p-[32px] sm:p-[56px] flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-[68px] h-[68px] rounded-full bg-[#EEF0FF] text-[#4B4AEF] flex items-center justify-center mb-[20px] ring-8 ring-[#EEF0FF]/60">
                    <CheckCircle2 className="w-[34px] h-[34px]" />
                  </div>
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#4B4AEF] bg-[#EEF0FF] px-[12px] py-[4px] rounded-full">
                    Registration Complete
                  </span>
                  <h2 className="font-heading text-[26px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#161822] mt-[14px]">
                    Profile Registered
                  </h2>
                  <p className="text-[14.5px] text-[#525874] max-w-[480px] mt-[10px] leading-relaxed">
                    Thank you,{" "}
                    <span className="font-semibold text-[#161822]">
                      {form.fullName}
                    </span>
                    . Your{" "}
                    {form.experienceType === "fresher"
                      ? "Fresher / Graduate"
                      : "Experienced"}{" "}
                    profile for{" "}
                    <span className="font-medium text-[#161822]">
                      {form.currentJobTitle}
                    </span>{" "}
                    ({form.highestQualification}) has been validated and prepared
                    for Virtus HR Solutions recruiters.
                  </p>

                  {form.resumeFile && (
                    <div className="mt-[20px] inline-flex items-center gap-[8px] rounded-xl bg-[#FAFBFD] border border-[#DCE0EC] px-[16px] py-[10px] text-[13px] text-[#525874]">
                      <FileText className="w-[15px] h-[15px] text-[#4B4AEF]" />
                      <span className="font-medium text-[#161822]">
                        {form.resumeFile.name}
                      </span>
                      <span className="text-[#8E95AA]">
                        ({formatFileSize(form.resumeFile.size)})
                      </span>
                    </div>
                  )}

                  <div className="mt-[30px] flex flex-wrap items-center justify-center gap-[12px]">
                    <Link
                      href="/"
                      className="inline-flex items-center justify-center gap-[8px] rounded-xl bg-[#4B4AEF] hover:bg-[#3D3CE0] text-white px-[26px] py-[11px] text-[13.5px] font-semibold shadow-[0_8px_20px_-6px_rgba(75,74,239,0.5)] transition-all"
                    >
                      Back to Home
                    </Link>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center justify-center rounded-xl border border-[#D4D8E6] bg-white hover:border-[#4B4AEF] hover:text-[#4B4AEF] text-[#4A5068] px-[20px] py-[11px] text-[13.5px] font-semibold transition-all"
                    >
                      Register Another Profile
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Top Step Header */}
                  <div className="px-[28px] sm:px-[48px] pt-[30px] pb-[22px] border-b border-[#EEF0F6] flex flex-wrap items-center justify-between gap-[16px]">
                    <div>
                      <h3 className="font-heading text-[16px] font-semibold text-[#161822]">
                        Step {step} of 4 &middot; {currentStepMeta.label}
                      </h3>
                      <p className="text-[13px] text-[#7C8299] mt-[3px]">
                        {currentStepMeta.helper}
                      </p>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Registration steps"
                      className="flex items-center gap-[4px] bg-[#F7F8FC] p-[4px] rounded-xl border border-[#ECEEF5]"
                    >
                      {WIZARD_STEPS.map((item) => {
                        const isActive = step === item.id;
                        const isCompleted =
                          step > item.id || item.id <= highestVisitedStep;
                        const canClick = isCompleted && !isActive;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            disabled={!canClick}
                            onClick={() => handleJumpToStep(item.id)}
                            className={`px-[12px] py-[6px] rounded-lg text-[12.5px] transition-all whitespace-nowrap ${
                              isActive
                                ? "bg-white text-[#4B4AEF] font-semibold shadow-sm"
                                : canClick
                                ? "text-[#5A607F] hover:text-[#161822] font-medium cursor-pointer"
                                : "text-[#A6ACC2] font-medium cursor-default"
                            }`}
                          >
                            {item.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Form Body */}
                  <div className="px-[28px] sm:px-[48px] py-[36px] flex-1">
                    {/* Visually hidden honeypot field to deter automated spam */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-0 w-0 overflow-hidden opacity-0"
                    >
                      <label htmlFor="reg-companyWebsite">
                        Company Website
                      </label>
                      <input
                        id="reg-companyWebsite"
                        type="text"
                        name="companyWebsite"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                      />
                    </div>

                    {visibleStepNotice && (
                      <div
                        ref={stepNoticeRef}
                        role="status"
                        aria-live="polite"
                        tabIndex={-1}
                        className="mb-[22px] flex items-start gap-[10px] rounded-xl bg-[#EEF0FF] border border-[#4B4AEF]/20 px-[16px] py-[12px] text-[13px] text-[#2E334D] outline-none"
                      >
                        <AlertCircle className="w-[16px] h-[16px] text-[#4B4AEF] shrink-0 mt-[2px]" />
                        <span>{visibleStepNotice}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[24px] gap-y-[22px]">
                      {step === 1 && (
                        <>
                          <div className="md:col-span-2">
                            <label htmlFor="reg-fullName" className={labelClass}>
                              Full Name <span className="text-[#4B4AEF]">*</span>
                            </label>
                            <input
                              id="reg-fullName"
                              type="text"
                              value={form.fullName}
                              onChange={(e) => {
                                setForm((prev) => ({
                                  ...prev,
                                  fullName: e.target.value,
                                }));
                                clearError("fullName");
                              }}
                              onBlur={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  fullName: normalizeTitleCase(prev.fullName),
                                }))
                              }
                              placeholder="e.g., Arjun Sengupta"
                              className={
                                errors.fullName ? inputErrorClass : inputBaseClass
                              }
                            />
                            {errors.fullName && (
                              <p className="text-[12px] text-red-600 mt-[5px]">
                                {errors.fullName}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="reg-email" className={labelClass}>
                              Email Address{" "}
                              <span className="text-[#4B4AEF]">*</span>
                            </label>
                            <input
                              id="reg-email"
                              type="email"
                              value={form.email}
                              onChange={(e) => {
                                setForm((prev) => ({
                                  ...prev,
                                  email: e.target.value,
                                }));
                                clearError("email");
                              }}
                              onBlur={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  email: normalizeEmail(prev.email),
                                }))
                              }
                              placeholder="name@example.com"
                              className={
                                errors.email ? inputErrorClass : inputBaseClass
                              }
                            />
                            {errors.email && (
                              <p className="text-[12px] text-red-600 mt-[5px]">
                                {errors.email}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="reg-phone" className={labelClass}>
                              Phone Number{" "}
                              <span className="text-[#4B4AEF]">*</span>
                            </label>
                            <input
                              id="reg-phone"
                              type="tel"
                              value={form.phone}
                              onChange={(e) => {
                                setForm((prev) => ({
                                  ...prev,
                                  phone: e.target.value,
                                }));
                                clearError("phone");
                              }}
                              placeholder="+91 98765 43210"
                              className={
                                errors.phone ? inputErrorClass : inputBaseClass
                              }
                            />
                            {errors.phone && (
                              <p className="text-[12px] text-red-600 mt-[5px]">
                                {errors.phone}
                              </p>
                            )}
                          </div>

                          <div className="md:col-span-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-[10px]">
                              <span className="text-[13px] font-medium text-[#161822]">
                                Current Location{" "}
                                <span className="text-[#4B4AEF]">*</span>
                              </span>

                              <div
                                role="radiogroup"
                                aria-label="Current location region"
                                className="inline-flex items-center rounded-xl border border-[#DCE0EC] bg-[#FAFBFD] p-[3px]"
                              >
                                {(
                                  [
                                    { key: "india", label: "India" },
                                    { key: "outside", label: "Outside India" },
                                  ] as const
                                ).map((opt) => {
                                  const active =
                                    form.locationScope === opt.key;
                                  return (
                                    <button
                                      key={opt.key}
                                      type="button"
                                      role="radio"
                                      aria-checked={active}
                                      onClick={() => {
                                        if (active) return;
                                        setForm((prev) => ({
                                          ...prev,
                                          locationScope: opt.key,
                                          currentState: "",
                                        }));
                                        clearError("currentState");
                                      }}
                                      className={`px-[12px] py-[5px] rounded-lg text-[12.5px] font-medium transition-all cursor-pointer ${
                                        active
                                          ? "bg-[#4B4AEF] text-white shadow-[0_2px_8px_rgba(75,74,239,0.28)]"
                                          : "text-[#525874] hover:text-[#161822]"
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label
                                  htmlFor="reg-city"
                                  className={labelClass}
                                >
                                  Current City{" "}
                                  <span className="text-[#4B4AEF]">*</span>
                                </label>
                                <input
                                  id="reg-city"
                                  type="text"
                                  value={form.currentCity}
                                  onChange={(e) => {
                                    setForm((prev) => ({
                                      ...prev,
                                      currentCity: e.target.value,
                                    }));
                                    clearError("currentCity");
                                  }}
                                  onBlur={() =>
                                    setForm((prev) => ({
                                      ...prev,
                                      currentCity: normalizeTitleCase(
                                        prev.currentCity
                                      ),
                                    }))
                                  }
                                  placeholder={
                                    form.locationScope === "india"
                                      ? "e.g., Bengaluru"
                                      : "e.g., Dubai"
                                  }
                                  className={
                                    errors.currentCity
                                      ? inputErrorClass
                                      : inputBaseClass
                                  }
                                />
                                {errors.currentCity && (
                                  <p className="text-[12px] text-red-600 mt-[5px]">
                                    {errors.currentCity}
                                  </p>
                                )}
                              </div>

                              <div>
                                <label
                                  htmlFor="reg-state"
                                  className={labelClass}
                                >
                                  {form.locationScope === "india"
                                    ? "State / UT"
                                    : "Country / Region"}{" "}
                                  <span className="text-[#4B4AEF]">*</span>
                                </label>
                                {form.locationScope === "india" ? (
                                  <select
                                    id="reg-state"
                                    value={form.currentState}
                                    onChange={(e) => {
                                      setForm((prev) => ({
                                        ...prev,
                                        currentState: e.target.value,
                                      }));
                                      clearError("currentState");
                                    }}
                                    className={
                                      errors.currentState
                                        ? inputErrorClass
                                        : inputBaseClass
                                    }
                                  >
                                    <option value="">
                                      Select state or UT...
                                    </option>
                                    {INDIAN_STATES_AND_UTS.map((stateName) => (
                                      <option key={stateName} value={stateName}>
                                        {stateName}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <input
                                    id="reg-state"
                                    type="text"
                                    value={form.currentState}
                                    onChange={(e) => {
                                      setForm((prev) => ({
                                        ...prev,
                                        currentState: e.target.value,
                                      }));
                                      clearError("currentState");
                                    }}
                                    onBlur={() =>
                                      setForm((prev) => ({
                                        ...prev,
                                        currentState: normalizeTitleCase(
                                          prev.currentState
                                        ),
                                      }))
                                    }
                                    placeholder="e.g., United Arab Emirates"
                                    className={
                                      errors.currentState
                                        ? inputErrorClass
                                        : inputBaseClass
                                    }
                                  />
                                )}
                                {errors.currentState && (
                                  <p className="text-[12px] text-red-600 mt-[5px]">
                                    {errors.currentState}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="md:col-span-2">
                            <label
                              htmlFor="reg-nationality"
                              className={labelClass}
                            >
                              Nationality{" "}
                              <span className="text-[#4B4AEF]">*</span>
                            </label>
                            <input
                              id="reg-nationality"
                              type="text"
                              value={form.nationality}
                              onChange={(e) => {
                                setForm((prev) => ({
                                  ...prev,
                                  nationality: e.target.value,
                                }));
                                clearError("nationality");
                              }}
                              onBlur={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  nationality: normalizeTitleCase(
                                    prev.nationality
                                  ),
                                }))
                              }
                              placeholder="e.g., Indian"
                              className={
                                errors.nationality
                                  ? inputErrorClass
                                  : inputBaseClass
                              }
                            />
                            {errors.nationality && (
                              <p className="text-[12px] text-red-600 mt-[5px]">
                                {errors.nationality}
                              </p>
                            )}
                          </div>
                        </>
                      )}

                      {step === 2 && (
                        <>
                          {/* Work Status Segmented Toggle */}
                          <div className="md:col-span-2">
                            <span className={labelClass}>
                              Candidate Category{" "}
                              <span className="text-[#4B4AEF]">*</span>
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                              <button
                                type="button"
                                onClick={() =>
                                  handleExperienceTypeChange("experienced")
                                }
                                className={`flex items-start gap-[12px] text-left rounded-xl border p-[15px] transition-all cursor-pointer ${
                                  form.experienceType === "experienced"
                                    ? "border-[#4B4AEF] bg-[#F4F5FF] ring-2 ring-[#4B4AEF]/15"
                                    : "border-[#DCE0EC] bg-[#FAFBFD] hover:bg-white hover:border-[#B9C0DA]"
                                }`}
                              >
                                <span
                                  className={`w-[36px] h-[36px] rounded-xl flex items-center justify-center shrink-0 ${
                                    form.experienceType === "experienced"
                                      ? "bg-[#4B4AEF] text-white"
                                      : "bg-white text-[#6A718A] border border-[#E5E8F2]"
                                  }`}
                                >
                                  <Briefcase className="w-[17px] h-[17px]" />
                                </span>
                                <span className="min-w-0">
                                  <span
                                    className={`block text-[13.5px] font-semibold ${
                                      form.experienceType === "experienced"
                                        ? "text-[#4B4AEF]"
                                        : "text-[#161822]"
                                    }`}
                                  >
                                    Experienced Professional
                                  </span>
                                  <span className="block text-[12px] text-[#7C8299] mt-[2px]">
                                    I have prior full-time work experience
                                  </span>
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleExperienceTypeChange("fresher")
                                }
                                className={`flex items-start gap-[12px] text-left rounded-xl border p-[15px] transition-all cursor-pointer ${
                                  form.experienceType === "fresher"
                                    ? "border-[#4B4AEF] bg-[#F4F5FF] ring-2 ring-[#4B4AEF]/15"
                                    : "border-[#DCE0EC] bg-[#FAFBFD] hover:bg-white hover:border-[#B9C0DA]"
                                }`}
                              >
                                <span
                                  className={`w-[36px] h-[36px] rounded-xl flex items-center justify-center shrink-0 ${
                                    form.experienceType === "fresher"
                                      ? "bg-[#4B4AEF] text-white"
                                      : "bg-white text-[#6A718A] border border-[#E5E8F2]"
                                  }`}
                                >
                                  <GraduationCap className="w-[18px] h-[18px]" />
                                </span>
                                <span className="min-w-0">
                                  <span
                                    className={`block text-[13.5px] font-semibold ${
                                      form.experienceType === "fresher"
                                        ? "text-[#4B4AEF]"
                                        : "text-[#161822]"
                                    }`}
                                  >
                                    Fresher / Student
                                  </span>
                                  <span className="block text-[12px] text-[#7C8299] mt-[2px]">
                                    Recent graduate or seeking my first role
                                  </span>
                                </span>
                              </button>
                            </div>
                          </div>

                          {/* Job Title / Target Role */}
                          <div>
                            <label htmlFor="reg-jobTitle" className={labelClass}>
                              {form.experienceType === "fresher"
                                ? "Target Job Role"
                                : "Current / Last Job Title"}{" "}
                              <span className="text-[#4B4AEF]">*</span>
                            </label>
                            <input
                              id="reg-jobTitle"
                              type="text"
                              value={form.currentJobTitle}
                              onChange={(e) => {
                                setForm((prev) => ({
                                  ...prev,
                                  currentJobTitle: e.target.value,
                                }));
                                clearError("currentJobTitle");
                              }}
                              onBlur={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  currentJobTitle: normalizeJobTitle(
                                    prev.currentJobTitle
                                  ),
                                }))
                              }
                              placeholder={
                                form.experienceType === "fresher"
                                  ? "e.g., Graduate Trainee, Junior Developer, HR Intern"
                                  : "e.g., Operations Manager, Software Engineer"
                              }
                              className={
                                errors.currentJobTitle
                                  ? inputErrorClass
                                  : inputBaseClass
                              }
                            />
                            {errors.currentJobTitle && (
                              <p className="text-[12px] text-red-600 mt-[5px]">
                                {errors.currentJobTitle}
                              </p>
                            )}
                          </div>

                          {/* Highest Qualification */}
                          <div>
                            <label
                              htmlFor="reg-qualification"
                              className={labelClass}
                            >
                              Highest Qualification{" "}
                              <span className="text-[#4B4AEF]">*</span>
                            </label>
                            <input
                              id="reg-qualification"
                              type="text"
                              value={form.highestQualification}
                              onChange={(e) => {
                                setForm((prev) => ({
                                  ...prev,
                                  highestQualification: e.target.value,
                                }));
                                clearError("highestQualification");
                              }}
                              placeholder={
                                form.experienceType === "fresher"
                                  ? "e.g., B.Tech CSE (AI/ML), BBA, B.Com"
                                  : "e.g., B.Tech CSE, MBA Finance, B.Com"
                              }
                              className={
                                errors.highestQualification
                                  ? inputErrorClass
                                  : inputBaseClass
                              }
                            />
                            {errors.highestQualification && (
                              <p className="text-[12px] text-red-600 mt-[5px]">
                                {errors.highestQualification}
                              </p>
                            )}
                          </div>

                          {/* Experience & Industry (Experienced only) */}
                          {form.experienceType === "experienced" && (
                            <>
                              <div>
                                <label
                                  htmlFor="reg-experience"
                                  className={labelClass}
                                >
                                  Total Experience{" "}
                                  <span className="text-[#4B4AEF]">*</span>
                                </label>
                                <select
                                  id="reg-experience"
                                  value={form.totalExperience}
                                  onChange={(e) => {
                                    setForm((prev) => ({
                                      ...prev,
                                      totalExperience: e.target.value,
                                    }));
                                    clearError("totalExperience");
                                  }}
                                  className={
                                    errors.totalExperience
                                      ? inputErrorClass
                                      : inputBaseClass
                                  }
                                >
                                  <option value="">
                                    Select experience range
                                  </option>
                                  {EXPERIENCE_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                                {errors.totalExperience && (
                                  <p className="text-[12px] text-red-600 mt-[5px]">
                                    {errors.totalExperience}
                                  </p>
                                )}
                              </div>

                              <div>
                                <label
                                  htmlFor="reg-industry"
                                  className={labelClass}
                                >
                                  Current / Last Industry{" "}
                                  <span className="text-[#4B4AEF]">*</span>
                                </label>
                                <select
                                  id="reg-industry"
                                  value={form.industry}
                                  onChange={(e) => {
                                    setForm((prev) => ({
                                      ...prev,
                                      industry: e.target.value,
                                    }));
                                    clearError("industry");
                                  }}
                                  className={
                                    errors.industry
                                      ? inputErrorClass
                                      : inputBaseClass
                                  }
                                >
                                  <option value="">
                                    Select current or last industry
                                  </option>
                                  {INDUSTRY_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                                {errors.industry && (
                                  <p className="text-[12px] text-red-600 mt-[5px]">
                                    {errors.industry}
                                  </p>
                                )}
                              </div>
                            </>
                          )}

                          {/* Key Skills */}
                          <div className="md:col-span-2">
                            <label htmlFor="reg-skills" className={labelClass}>
                              Key Skills <span className="text-[#4B4AEF]">*</span>
                            </label>
                            <div
                              className={`rounded-xl border px-[14px] py-[10px] transition-all focus-within:ring-4 ${
                                errors.keySkills
                                  ? "border-red-400 bg-white focus-within:border-red-500 focus-within:ring-red-100"
                                  : "border-[#DCE0EC] bg-[#FAFBFD] focus-within:bg-white focus-within:border-[#4B4AEF] focus-within:ring-[#4B4AEF]/10"
                              }`}
                            >
                              {form.keySkills.length > 0 && (
                                <div className="flex flex-wrap gap-[6px] mb-[8px]">
                                  {form.keySkills.map((skill) => (
                                    <span
                                      key={skill}
                                      className="inline-flex items-center gap-[6px] rounded-lg bg-[#EEF0FF] text-[#4B4AEF] px-[10px] py-[4px] text-[12.5px] font-medium"
                                    >
                                      <span>{skill}</span>
                                      <button
                                        type="button"
                                        onClick={() => removeSkill(skill)}
                                        aria-label={`Remove ${skill}`}
                                        className="hover:text-[#161822] transition-colors"
                                      >
                                        <X className="w-[12.5px] h-[12.5px]" />
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              )}

                              <input
                                id="reg-skills"
                                type="text"
                                value={skillInput}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val.includes(",")) {
                                    addSkillsFromInput(val);
                                  } else {
                                    setSkillInput(val);
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === ",") {
                                    e.preventDefault();
                                    if (skillInput.trim()) {
                                      addSkillsFromInput(skillInput);
                                    }
                                  } else if (
                                    e.key === "Backspace" &&
                                    !skillInput &&
                                    form.keySkills.length > 0
                                  ) {
                                    const last =
                                      form.keySkills[form.keySkills.length - 1];
                                    removeSkill(last);
                                  }
                                }}
                                onBlur={() => {
                                  if (skillInput.trim()) {
                                    addSkillsFromInput(skillInput);
                                  }
                                }}
                                placeholder={
                                  form.experienceType === "fresher"
                                    ? "Add technical, academic, or internship skills and press Enter"
                                    : "Type a skill (e.g., React, Supply Chain, SAP) and press Enter"
                                }
                                className="w-full bg-transparent text-[14px] text-[#161822] placeholder:text-[#9AA0B5] outline-none py-[2px]"
                              />
                            </div>
                            <p className="text-[12px] text-[#8E95AA] mt-[6px]">
                              Press Enter or separate skills with commas to add
                              tags.
                            </p>
                            {errors.keySkills && (
                              <p className="text-[12px] text-red-600 mt-[4px]">
                                {errors.keySkills}
                              </p>
                            )}
                          </div>
                        </>
                      )}

                      {step === 3 && (
                        <>
                          <div className="md:col-span-2">
                            <label
                              htmlFor="reg-prefIndustry"
                              className={labelClass}
                            >
                              Preferred Industry{" "}
                              <span className="text-[#4B4AEF]">*</span>
                            </label>
                            <select
                              id="reg-prefIndustry"
                              value={form.preferredIndustry}
                              onChange={(e) => {
                                setForm((prev) => ({
                                  ...prev,
                                  preferredIndustry: e.target.value,
                                }));
                                clearError("preferredIndustry");
                              }}
                              className={
                                errors.preferredIndustry
                                  ? inputErrorClass
                                  : inputBaseClass
                              }
                            >
                              <option value="">
                                Select your preferred target industry
                              </option>
                              {PREFERRED_INDUSTRY_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                            {errors.preferredIndustry && (
                              <p className="text-[12px] text-red-600 mt-[5px]">
                                {errors.preferredIndustry}
                              </p>
                            )}
                          </div>

                          <div className="md:col-span-2">
                            <span className={labelClass}>
                              Availability / Notice Period{" "}
                              <span className="text-[#4B4AEF]">*</span>
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-[12px]">
                              {availabilityOptions.map((opt, index) => {
                                const selected =
                                  form.availability === opt.value;
                                return (
                                  <button
                                    key={opt.value}
                                    id={
                                      index === 0
                                        ? "reg-availability"
                                        : undefined
                                    }
                                    type="button"
                                    onClick={() => {
                                      setForm((prev) => ({
                                        ...prev,
                                        availability: opt.value,
                                      }));
                                      clearError("availability");
                                    }}
                                    className={`text-left rounded-xl border p-[14px] transition-all cursor-pointer ${
                                      selected
                                        ? "border-[#4B4AEF] bg-[#F4F5FF] ring-2 ring-[#4B4AEF]/15"
                                        : "border-[#DCE0EC] bg-[#FAFBFD] hover:bg-white hover:border-[#B9C0DA]"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-[8px]">
                                      <span
                                        className={`text-[13.5px] font-semibold ${
                                          selected
                                            ? "text-[#4B4AEF]"
                                            : "text-[#161822]"
                                        }`}
                                      >
                                        {opt.value}
                                      </span>
                                      <span
                                        className={`w-[16px] h-[16px] rounded-full border flex items-center justify-center shrink-0 ${
                                          selected
                                            ? "border-[#4B4AEF] bg-[#4B4AEF]"
                                            : "border-[#CBD1E1] bg-white"
                                        }`}
                                      >
                                        {selected && (
                                          <span className="w-[6px] h-[6px] rounded-full bg-white" />
                                        )}
                                      </span>
                                    </div>
                                    <p className="text-[12px] text-[#7C8299] mt-[4px] leading-snug">
                                      {opt.hint}
                                    </p>
                                  </button>
                                );
                              })}
                            </div>
                            {errors.availability && (
                              <p className="text-[12px] text-red-600 mt-[6px]">
                                {errors.availability}
                              </p>
                            )}
                          </div>
                        </>
                      )}

                      {step === 4 && (
                        <>
                          <div className="md:col-span-2">
                            <label htmlFor="reg-resume" className={labelClass}>
                              Upload Resume
                            </label>
                            <input
                              ref={fileInputRef}
                              id="reg-resume"
                              type="file"
                              disabled={isSubmitting}
                              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                              onChange={(e) => {
                                const selected = e.target.files?.[0] ?? null;
                                validateAndAttachResume(selected);
                                e.target.value = "";
                              }}
                              className="sr-only"
                            />

                            {form.resumeFile ? (
                              <div className="rounded-xl border border-[#DCE0EC] bg-[#FAFBFD] p-[16px] flex items-center justify-between gap-[12px]">
                                <div className="flex items-center gap-[12px] min-w-0">
                                  <div className="w-[40px] h-[40px] rounded-xl bg-[#EEF0FF] text-[#4B4AEF] flex items-center justify-center shrink-0">
                                    <FileText className="w-[18px] h-[18px]" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-[13.5px] font-semibold text-[#161822] truncate">
                                      {form.resumeFile.name}
                                    </p>
                                    <p className="text-[12px] text-[#7C8299]">
                                      {formatFileSize(form.resumeFile.size)}{" "}
                                      &middot; Ready for submission
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  disabled={isSubmitting}
                                  onClick={handleRemoveResume}
                                  aria-label="Remove selected resume"
                                  className="p-[8px] rounded-lg text-[#8E95AA] hover:text-red-600 hover:bg-white disabled:opacity-40 transition-colors shrink-0"
                                >
                                  <X className="w-[16px] h-[16px]" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => fileInputRef.current?.click()}
                                onDragOver={(e) => {
                                  if (isSubmitting) return;
                                  e.preventDefault();
                                  setDragActive(true);
                                }}
                                onDragLeave={() => setDragActive(false)}
                                onDrop={(e) => {
                                  if (isSubmitting) return;
                                  e.preventDefault();
                                  setDragActive(false);
                                  const dropped =
                                    e.dataTransfer.files?.[0] ?? null;
                                  validateAndAttachResume(dropped);
                                }}
                                className={`w-full rounded-2xl border-2 border-dashed px-[24px] py-[32px] text-center transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                                  errors.resumeFile
                                    ? "border-red-400 bg-red-50/30"
                                    : dragActive
                                    ? "border-[#4B4AEF] bg-[#EEF0FF]/50"
                                    : "border-[#DCE0EC] bg-[#FAFBFD] hover:border-[#4B4AEF] hover:bg-[#F6F7FF]"
                                }`}
                              >
                                <div className="w-[46px] h-[46px] rounded-2xl bg-[#EEF0FF] text-[#4B4AEF] flex items-center justify-center mx-auto mb-[12px]">
                                  <Upload className="w-[20px] h-[20px]" />
                                </div>
                                <p className="text-[14px] font-semibold text-[#161822]">
                                  Click to upload or drag &amp; drop your CV
                                </p>
                                <p className="text-[12.5px] text-[#7C8299] mt-[4px]">
                                  Supported formats: PDF, DOC, DOCX &middot;
                                  Maximum file size 5 MB
                                </p>
                              </button>
                            )}

                            {errors.resumeFile && (
                              <p className="text-[12px] text-red-600 mt-[6px]">
                                {errors.resumeFile}
                              </p>
                            )}
                          </div>

                          <div className="md:col-span-2">
                            <span className={labelClass}>
                              Confidentiality Consent{" "}
                              <span className="text-[#4B4AEF]">*</span>
                            </span>
                            <label
                              className={`flex items-start gap-[12px] rounded-xl border p-[18px] cursor-pointer transition-colors ${
                                errors.consentConfirmed
                                  ? "border-red-400 bg-red-50/20"
                                  : form.consentConfirmed
                                  ? "border-[#4B4AEF]/40 bg-[#F7F8FF]"
                                  : "border-[#E5E8F2] bg-[#FAFBFD] hover:border-[#CBD1E1]"
                              }`}
                            >
                              <input
                                id="reg-consent"
                                type="checkbox"
                                disabled={isSubmitting}
                                checked={form.consentConfirmed}
                                onChange={(e) => {
                                  setForm((prev) => ({
                                    ...prev,
                                    consentConfirmed: e.target.checked,
                                  }));
                                  clearError("consentConfirmed");
                                }}
                                className="mt-[2px] w-[17px] h-[17px] rounded border-[#D4D8E4] text-[#4B4AEF] focus:ring-[#4B4AEF]/25 shrink-0 accent-[#4B4AEF] disabled:opacity-60"
                              />
                              <span className="text-[13px] leading-relaxed text-[#525874]">
                                I confirm the information provided is accurate
                                and consent to Virtus HR Solutions using my
                                profile strictly for recruitment purposes.
                              </span>
                            </label>
                            {errors.consentConfirmed && (
                              <p className="text-[12px] text-red-600 mt-[6px]">
                                {errors.consentConfirmed}
                              </p>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Submission Error Banner */}
                  {submitError && step === 4 && (
                    <div
                      role="alert"
                      className="mx-[28px] sm:mx-[48px] mb-[20px] flex items-start gap-[10px] rounded-xl bg-red-50 border border-red-200/80 px-[16px] py-[12px] text-[13px] text-red-700"
                    >
                      <AlertCircle className="w-[16px] h-[16px] shrink-0 mt-[2px]" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Bottom Action Footer */}
                  <div className="px-[28px] sm:px-[48px] py-[22px] bg-[#FAFBFD] border-t border-[#EEF0F6] flex flex-col sm:flex-row items-center justify-between gap-[16px]">
                    <div className="flex items-center gap-[12px]">
                      <div className="w-[176px] h-[8px] bg-[#E8EBF4] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#4B4AEF] rounded-full transition-all duration-300"
                          style={{ width: `${progress.pct}%` }}
                        />
                      </div>
                      <span className="text-[12.5px] font-medium text-[#7C8299] whitespace-nowrap">
                        {progress.caption}
                      </span>
                    </div>

                    <div className="flex items-center gap-[10px] w-full sm:w-auto justify-end">
                      <button
                        type="button"
                        disabled={step === 1 || isSubmitting}
                        onClick={handlePrevious}
                        className="inline-flex items-center justify-center gap-[6px] rounded-xl border border-[#D4D8E6] bg-white hover:border-[#4B4AEF] hover:text-[#4B4AEF] text-[#4A5068] disabled:opacity-45 disabled:hover:border-[#D4D8E6] disabled:hover:text-[#4A5068] disabled:cursor-not-allowed px-[20px] py-[10px] text-[13.5px] font-semibold transition-all"
                      >
                        <ArrowLeft className="w-[14px] h-[14px]" />
                        <span>Previous</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => void handleNext()}
                        className="inline-flex items-center justify-center gap-[6px] rounded-xl bg-[#4B4AEF] hover:bg-[#3D3CE0] disabled:opacity-75 disabled:cursor-not-allowed text-white px-[28px] py-[10px] text-[13.5px] font-semibold shadow-[0_8px_20px_-6px_rgba(75,74,239,0.5)] transition-all cursor-pointer"
                      >
                        {submitStage === "uploading" ? (
                          <>
                            <Loader2 className="w-[14px] h-[14px] animate-spin" />
                            <span>Uploading resume...</span>
                          </>
                        ) : submitStage === "saving" ? (
                          <>
                            <Loader2 className="w-[14px] h-[14px] animate-spin" />
                            <span>Submitting profile...</span>
                          </>
                        ) : (
                          <>
                            <span>
                              {step === 4 ? "Submit Profile" : "Continue"}
                            </span>
                            <ArrowRight className="w-[14px] h-[14px]" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        <CandidateCommitmentSections />
      </main>

      {/* Curtain Reveal Footer matching ContactClient & AboutClient */}
      <div id="contact" ref={footerRevealRef}>
        <div
          aria-hidden="true"
          style={{ height: footerHeight }}
          className="hidden lg:block pointer-events-none"
        />
        <Footer
          footerRef={footerRef}
          revealRef={footerRevealRef}
          onOpenResume={openResume}
        />
      </div>

      <ResumeModal
        open={resumeOpen}
        defaultRole={resumeRole}
        onClose={() => setResumeOpen(false)}
      />
    </MotionConfig>
  );
}
