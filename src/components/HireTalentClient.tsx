"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  X,
} from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ResumeModal from "@/components/ResumeModal";
import ScrollProgressIndicator from "@/components/ScrollProgressIndicator";
import {
  createJdUploadUrlAction,
  removePendingJdAction,
  submitRecruiterRequestAction,
} from "@/lib/actions/publicFormActions";
import { createClient } from "@/lib/supabase/client";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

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
  "Hospitality",
  "Other",
] as const;

const INDUSTRY_QUERY_ALIAS: Record<string, string> = {
  technology: "Information Technology",
  "information technology": "Information Technology",
  finance: "Banking & Finance",
  "banking & finance": "Banking & Finance",
  healthcare: "Healthcare & Pharma",
  "healthcare & pharma": "Healthcare & Pharma",
  manufacturing: "Manufacturing & Engineering",
  "manufacturing & engineering": "Manufacturing & Engineering",
  logistics: "Logistics & Supply Chain",
  "logistics & supply chain": "Logistics & Supply Chain",
  education: "Education",
  hospitality: "Hospitality",
  consulting: "Consulting & HR",
  "consulting & hr": "Consulting & HR",
  retail: "Retail & E-Commerce",
  telecom: "Telecom & Media",
};

const WORK_MODE_OPTIONS = ["On-site", "Hybrid", "Remote"] as const;

const EXPERIENCE_RANGE_OPTIONS = [
  "Fresher (0 Years)",
  "1–3 Years",
  "3–5 Years",
  "5–8 Years",
  "8+ Years",
] as const;

const EDUCATION_OPTIONS = [
  "Any Graduate",
  "B.Tech / B.E.",
  "MBA / PGDM",
  "M.Tech / M.E.",
  "BBA / BCA",
  "MCA / M.Sc.",
  "Diploma / ITI",
  "12th Pass",
  "Ph.D.",
  "Other",
] as const;

const HIRING_URGENCY_OPTIONS = [
  { value: "Immediate", label: "Immediate" },
  { value: "Within 15 Days", label: "Within 15 Days" },
  { value: "Within 30 Days", label: "Within 30 Days" },
  { value: "Within 60 Days", label: "Within 60 Days" },
  { value: "Flexible", label: "Flexible" },
] as const;

const TRUST_CHIPS = [
  { label: "Pre-Vetted Talent", Icon: ShieldCheck },
  { label: "Fast Shortlists", Icon: Clock },
  { label: "Dedicated Account Lead", Icon: Users },
] as const;

const MANDATE_STAGES = [
  {
    number: "01",
    title: "Company & Contact",
    subtitle: "Point of contact & business details",
    Icon: Building2,
  },
  {
    number: "02",
    title: "Role & Hiring Details",
    subtitle: "Position, headcount, sector & location",
    Icon: Briefcase,
  },
  {
    number: "03",
    title: "Timeline, JD & Consent",
    subtitle: "Urgency, skills, JD upload & consent",
    Icon: Clock,
  },
] as const;

const MAX_JD_BYTES = 5 * 1024 * 1024;
const ALLOWED_JD_EXTENSIONS = new Set(["pdf", "doc", "docx"]);

/* ------------------------------------------------------------------ */
/*  Form state type                                                    */
/* ------------------------------------------------------------------ */

interface RequisitionFormState {
  companyName: string;
  contactPerson: string;
  businessEmail: string;
  phone: string;
  websiteUrl: string;
  jobTitle: string;
  openingsCount: string;
  industry: string;
  location: string;
  workMode: string;
  experienceRange: string;
  educationQualification: string;
  budgetRange: string;
  mandatorySkills: string[];
  hiringTimeline: string;
  jobDescription: string;
  consentConfirmed: boolean;
}

type FormKey = keyof RequisitionFormState;
type FieldErrors = Partial<Record<FormKey, string>>;

const FIELD_ELEMENT_IDS: Record<FormKey, string> = {
  companyName: "hire-companyName",
  contactPerson: "hire-contactPerson",
  businessEmail: "hire-businessEmail",
  phone: "hire-phone",
  websiteUrl: "hire-websiteUrl",
  jobTitle: "hire-jobTitle",
  openingsCount: "hire-openingsCount",
  industry: "hire-industry",
  location: "hire-location",
  workMode: "hire-workMode",
  experienceRange: "hire-experienceRange",
  educationQualification: "hire-educationQualification",
  budgetRange: "hire-budgetRange",
  mandatorySkills: "hire-mandatorySkills",
  hiringTimeline: "hire-hiringTimeline",
  jobDescription: "hire-jobDescription",
  consentConfirmed: "hire-consentConfirmed",
};

const INITIAL_FORM_STATE: RequisitionFormState = {
  companyName: "",
  contactPerson: "",
  businessEmail: "",
  phone: "",
  websiteUrl: "",
  jobTitle: "",
  openingsCount: "1",
  industry: "",
  location: "",
  workMode: "",
  experienceRange: "",
  educationQualification: "",
  budgetRange: "",
  mandatorySkills: [],
  hiringTimeline: "",
  jobDescription: "",
  consentConfirmed: false,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ------------------------------------------------------------------ */
/*  Style helpers                                                      */
/* ------------------------------------------------------------------ */

const labelClass =
  "block text-[13px] font-medium text-[#161822] mb-[7px]";

const optionalHint = (
  <span className="text-[11.5px] font-normal text-[#9CA3B8] ml-[4px]">
    (Optional)
  </span>
);

function getInputClassName(hasError: boolean) {
  return `w-full h-[46px] px-[14px] rounded-xl border text-[14px] text-[#161822] placeholder:text-[#989FB3] transition-colors focus:outline-none ${
    hasError
      ? "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
      : "border-[#DCE0EC] bg-[#FAFBFD] hover:border-[#C5CBDC] focus:bg-white focus:border-[#4B4AEF] focus:ring-4 focus:ring-[#4B4AEF]/10"
  }`;
}

function getTextareaClassName(hasError: boolean) {
  return `w-full min-h-[116px] px-[14px] py-[12px] rounded-xl border text-[14px] leading-relaxed text-[#161822] placeholder:text-[#989FB3] transition-colors focus:outline-none resize-none ${
    hasError
      ? "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
      : "border-[#DCE0EC] bg-[#FAFBFD] hover:border-[#C5CBDC] focus:bg-white focus:border-[#4B4AEF] focus:ring-4 focus:ring-[#4B4AEF]/10"
  }`;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function resolveJdContentType(file: File): string {
  if (file.type) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "application/pdf";
  if (ext === "doc") return "application/msword";
  if (ext === "docx")
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  return "application/octet-stream";
}

function isValidJdFile(file: File): { valid: boolean; message?: string } {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_JD_EXTENSIONS.has(ext)) {
    return { valid: false, message: "Only PDF, DOC, or DOCX files are allowed." };
  }
  if (file.size > MAX_JD_BYTES) {
    return { valid: false, message: "File size must be under 5 MB." };
  }
  if (file.size === 0) {
    return { valid: false, message: "File appears to be empty." };
  }
  return { valid: true };
}

/* ------------------------------------------------------------------ */
/*  Pill Selector Component                                            */
/* ------------------------------------------------------------------ */

function PillSelector({
  options,
  value,
  onChange,
  disabled,
  hasError,
  id,
}: {
  options: readonly (string | { value: string; label: string })[];
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  id?: string;
}) {
  return (
    <div id={id} className="flex flex-wrap gap-[8px]" role="radiogroup">
      {options.map((opt) => {
        const val = typeof opt === "string" ? opt : opt.value;
        const label = typeof opt === "string" ? opt : opt.label;
        const selected = value === val;
        return (
          <button
            key={val}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(val)}
            className={`inline-flex items-center px-[16px] py-[9px] rounded-xl border text-[13.5px] font-medium transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
              selected
                ? "bg-[#4B4AEF] border-[#4B4AEF] text-white shadow-[0_2px_8px_rgba(75,74,239,0.3)]"
                : hasError
                  ? "bg-red-50/30 border-red-300 text-red-700 hover:border-red-400"
                  : "bg-[#FAFBFD] border-[#DCE0EC] text-[#525874] hover:border-[#4B4AEF] hover:text-[#4B4AEF]"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Skill Chip Input Component                                         */
/* ------------------------------------------------------------------ */

function SkillChipInput({
  skills,
  onChange,
  disabled,
  hasError,
  id,
}: {
  skills: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
  hasError?: boolean;
  id?: string;
}) {
  const [inputValue, setInputValue] = useState("");

  const addSkill = useCallback(
    (raw: string) => {
      const trimmed = raw.trim().slice(0, 80);
      if (!trimmed) return;
      if (skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return;
      if (skills.length >= 20) return;
      onChange([...skills, trimmed]);
    },
    [skills, onChange]
  );

  const removeSkill = (index: number) => {
    onChange(skills.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill(inputValue);
      setInputValue("");
    }
    if (e.key === "Backspace" && !inputValue && skills.length > 0) {
      removeSkill(skills.length - 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    if (!pasted.includes(",")) return;
    e.preventDefault();

    const existingLower = new Set(skills.map((s) => s.toLowerCase()));
    const nextSkills = [...skills];

    for (const raw of pasted.split(",")) {
      const trimmed = raw.trim().slice(0, 80);
      if (!trimmed) continue;
      const lower = trimmed.toLowerCase();
      if (existingLower.has(lower)) continue;
      if (nextSkills.length >= 20) break;
      existingLower.add(lower);
      nextSkills.push(trimmed);
    }

    if (nextSkills.length !== skills.length) {
      onChange(nextSkills);
    }
    setInputValue("");
  };

  return (
    <div
      id={id}
      className={`w-full min-h-[46px] px-[12px] py-[8px] rounded-xl border text-[14px] transition-colors focus-within:outline-none flex flex-wrap items-center gap-[6px] ${
        hasError
          ? "border-red-400 bg-red-50/30 focus-within:border-red-500 focus-within:ring-4 focus-within:ring-red-500/10"
          : "border-[#DCE0EC] bg-[#FAFBFD] hover:border-[#C5CBDC] focus-within:bg-white focus-within:border-[#4B4AEF] focus-within:ring-4 focus-within:ring-[#4B4AEF]/10"
      }`}
    >
      {skills.map((skill, i) => (
        <span
          key={`${skill}-${i}`}
          className="inline-flex items-center gap-[4px] bg-[#EEF0FF] text-[#4B4AEF] border border-[#4B4AEF]/15 px-[10px] py-[4px] rounded-lg text-[12.5px] font-medium"
        >
          {skill}
          <button
            type="button"
            disabled={disabled}
            onClick={() => removeSkill(i)}
            className="hover:text-red-500 transition-colors cursor-pointer disabled:cursor-not-allowed"
            aria-label={`Remove ${skill}`}
          >
            <X className="w-[12px] h-[12px]" />
          </button>
        </span>
      ))}
      <input
        type="text"
        disabled={disabled}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onBlur={() => {
          if (inputValue.trim()) {
            addSkill(inputValue);
            setInputValue("");
          }
        }}
        placeholder={skills.length === 0 ? "Type a skill and press Enter…" : ""}
        className="flex-1 min-w-[120px] bg-transparent outline-none text-[14px] text-[#161822] placeholder:text-[#989FB3] h-[28px]"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function HireTalentClient() {
  const [form, setForm] = useState<RequisitionFormState>(INITIAL_FORM_STATE);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  /* JD File upload */
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [jdUpload, setJdUpload] = useState<{
    file: File;
    path: string;
    signature: string;
  } | null>(null);
  const [jdError, setJdError] = useState<string | null>(null);
  const jdInputRef = useRef<HTMLInputElement>(null);

  /* Resume modal */
  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeRole, setResumeRole] = useState("General Candidate Registration");

  /* Curtain footer */
  const footerRef = useRef<HTMLElement>(null);
  const footerRevealRef = useRef<HTMLDivElement>(null);
  const [footerHeight, setFooterHeight] = useState(0);

  /* ---- Industry query-param prefill ---- */
  useEffect(() => {
    const rawIndustry = new URLSearchParams(window.location.search)
      .get("industry")
      ?.trim()
      .toLowerCase();
    if (!rawIndustry) return;

    const mapped =
      INDUSTRY_QUERY_ALIAS[rawIndustry] ??
      INDUSTRY_OPTIONS.find((opt) => opt.toLowerCase() === rawIndustry);
    if (mapped) {
      setForm((prev) => ({ ...prev, industry: prev.industry || mapped }));
    }
  }, []);

  /* ---- Footer height observer ---- */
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

  /* ---- Field error helpers ---- */
  const clearFieldError = (field: FormKey) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (submitError) setSubmitError(null);
  };

  const updateField = <K extends FormKey>(field: K, value: RequisitionFormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field);
  };

  /* ---- JD file handlers ---- */
  const cleanupPendingJd = (
    pending: { path: string; signature: string } | null
  ) => {
    if (!pending) return;
    void removePendingJdAction({
      jdPath: pending.path,
      jdUploadSignature: pending.signature,
    }).catch(() => {});
  };

  const handleJdSelect = (file: File | null) => {
    setJdError(null);
    if (!file) {
      cleanupPendingJd(jdUpload);
      setJdFile(null);
      setJdUpload(null);
      return;
    }
    const check = isValidJdFile(file);
    if (!check.valid) {
      setJdError(check.message ?? "Invalid file.");
      return;
    }
    if (jdUpload && jdUpload.file !== file) {
      cleanupPendingJd(jdUpload);
      setJdUpload(null);
    }
    setJdFile(file);
  };

  const handleJdDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file) handleJdSelect(file);
  };

  /* ---- Validation ---- */
  const validateForm = (): FieldErrors => {
    const next: FieldErrors = {};

    if (form.companyName.trim().length < 2) {
      next.companyName = "Enter your company or organization name.";
    }
    if (form.contactPerson.trim().length < 2) {
      next.contactPerson = "Enter the contact person's full name.";
    }
    if (!EMAIL_RE.test(form.businessEmail.trim())) {
      next.businessEmail = "Enter a valid work email address.";
    }
    const phoneDigits = form.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      next.phone = "Enter a valid 10+ digit phone or WhatsApp number.";
    }
    if (form.jobTitle.trim().length < 2) {
      next.jobTitle = "Enter the target job role or position title.";
    }
    const openingsNum = Math.floor(Number(form.openingsCount));
    if (!Number.isFinite(openingsNum) || openingsNum < 1 || openingsNum > 10000) {
      next.openingsCount = "Enter a valid number of openings (minimum 1).";
    }
    if (!form.industry.trim()) {
      next.industry = "Select an industry.";
    }
    if (form.location.trim().length < 2) {
      next.location = "Enter a job city/state or Remote.";
    }
    if (!form.workMode) {
      next.workMode = "Select a work mode.";
    }
    if (!form.experienceRange) {
      next.experienceRange = "Select the required experience level.";
    }
    if (!form.educationQualification) {
      next.educationQualification = "Select or enter education qualification.";
    }
    if (form.mandatorySkills.length === 0) {
      next.mandatorySkills = "Add at least one mandatory skill.";
    }
    if (!form.hiringTimeline.trim()) {
      next.hiringTimeline = "Select your hiring urgency / timeline.";
    }
    if (form.jobDescription.trim().length < 10) {
      next.jobDescription =
        "Share key skills and hiring requirements (at least 10 characters).";
    }
    if (!form.consentConfirmed) {
      next.consentConfirmed = "Please confirm consent to proceed.";
    }

    return next;
  };

  /* ---- Submit ---- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0] as FormKey;
      const targetEl = document.getElementById(FIELD_ELEMENT_IDS[firstKey]);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
        targetEl.focus({ preventScroll: true });
      }
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      /* Upload JD file if selected */
      let jdFileName: string | null = null;
      let jdFilePath: string | null = null;
      let jdFileSignature: string | null = null;

      if (jdFile) {
        if (jdUpload && jdUpload.file === jdFile) {
          jdFileName = jdFile.name;
          jdFilePath = jdUpload.path;
          jdFileSignature = jdUpload.signature;
        } else {
          const fileType = resolveJdContentType(jdFile);
          const uploadRes = await createJdUploadUrlAction({
            fileName: jdFile.name,
            fileSize: jdFile.size,
            fileType,
          });

          if (!uploadRes.success) {
            setSubmitError(
              uploadRes.error || "Unable to upload the JD file. Please try again."
            );
            setIsSubmitting(false);
            return;
          }

          const uploadFile =
            !jdFile.type && fileType
              ? new File([jdFile], jdFile.name, { type: fileType })
              : jdFile;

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
            console.error("[HireTalent] JD upload error:", uploadError.message);
            setSubmitError(
              "Unable to upload the JD file. Please verify the file and try again."
            );
            setIsSubmitting(false);
            return;
          }

          setJdUpload({
            file: jdFile,
            path: uploadRes.path,
            signature: uploadRes.signature,
          });

          jdFileName = jdFile.name;
          jdFilePath = uploadRes.path;
          jdFileSignature = uploadRes.signature;
        }
      }

      const result = await submitRecruiterRequestAction({
        companyName: form.companyName.trim(),
        contactPerson: form.contactPerson.trim(),
        businessEmail: form.businessEmail.trim(),
        phone: form.phone.trim(),
        websiteUrl: form.websiteUrl.trim() || undefined,
        jobTitle: form.jobTitle.trim(),
        openingsCount: Math.floor(Number(form.openingsCount)),
        industry: form.industry.trim(),
        location: form.location.trim(),
        workMode: form.workMode,
        experienceRange: form.experienceRange,
        educationQualification: form.educationQualification,
        budgetRange: form.budgetRange.trim() || undefined,
        mandatorySkills: form.mandatorySkills,
        hiringTimeline: form.hiringTimeline.trim(),
        jobDescription: form.jobDescription.trim(),
        jdFileName,
        jdFilePath,
        jdFileSignature,
        consentConfirmed: form.consentConfirmed,
        honeypot,
      });

      setIsSubmitting(false);

      if (!result.success) {
        if (result.jdRemoved) {
          setJdUpload(null);
        }
        setSubmitError(result.error);
        return;
      }

      setJdUpload(null);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setIsSubmitting(false);
      setSubmitError("An unexpected error occurred. Please try again.");
    }
  };

  const handleReset = () => {
    cleanupPendingJd(jdUpload);
    setForm(INITIAL_FORM_STATE);
    setHoneypot("");
    setErrors({});
    setSubmitError(null);
    setSubmitted(false);
    setJdFile(null);
    setJdUpload(null);
    setJdError(null);
  };

  /* ================================================================ */
  /*  RENDER                                                           */
  /* ================================================================ */

  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <ScrollProgressIndicator />

      <main className="relative z-10 bg-[#F8F9FC]">
        {/* Editorial Hero Header */}
        <section className="relative overflow-hidden bg-[#F8F9FC] pt-[104px] sm:pt-[118px] pb-[28px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(75,74,239,0.10),transparent_70%)]"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-[24px]">
              <div>
                <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#4B4AEF] bg-[#EEF0FF] border border-[#4B4AEF]/15 px-[14px] py-[6px] rounded-full inline-flex items-center gap-[8px]">
                  <Sparkles className="w-[13.5px] h-[13.5px] text-[#4B4AEF]" />
                  <span>Employer Talent Requisition</span>
                </span>

                <h1 className="font-heading text-[36px] sm:text-[46px] font-bold tracking-[-0.03em] leading-[1.08] text-[#111322] mt-[16px]">
                  Hire a{" "}
                  <span className="bg-[linear-gradient(135deg,#4B4AEF_0%,#7C5CFF_100%)] bg-clip-text text-transparent">
                    Talent
                  </span>
                </h1>

                <p className="text-[15.5px] text-[#525874] max-w-[610px] mt-[12px] leading-relaxed">
                  Share your hiring mandate with Virtus HR Solutions. Our
                  specialist recruiters source, screen, and deliver pre-vetted
                  candidates tailored to your team across India.
                </p>
              </div>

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

        {/* Full-Width Split-Panel Requisition Form Card */}
        <section
          aria-label="Employer hiring requisition form"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 lg:pb-20"
        >
          <div className="w-full bg-white rounded-[24px] border border-[#E5E8F2] shadow-[0_24px_70px_-24px_rgba(22,24,42,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
            {/* Left Royal-Indigo Mandate Rail */}
            <aside className="lg:col-span-4 bg-[linear-gradient(160deg,#4342EA_0%,#3432D6_55%,#2725B8_100%)] p-[32px] sm:p-[40px] text-white flex flex-col relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[110px] -left-[90px] w-[280px] h-[280px] rounded-full bg-[#7C5CFF]/25 blur-[75px]"
              />

              <div className="relative z-10 lg:sticky lg:top-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
                  Client Mandate Brief
                </p>
                <h2 className="font-heading text-[20px] font-semibold text-white mt-[6px]">
                  Submit Your Hiring Request
                </h2>
                <p className="text-[13px] text-white/75 mt-[10px] leading-relaxed">
                  Provide key details about your open position so our account
                  consultants can begin sourcing immediately.
                </p>

                <ol className="mt-[34px] space-y-[22px] relative">
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute left-[18.25px] top-[19px] bottom-[19px] w-[1.5px] bg-white/20"
                  />

                  {MANDATE_STAGES.map(({ number, title, subtitle, Icon }) => (
                    <li
                      key={number}
                      className="relative flex items-start gap-[16px]"
                    >
                      <span className="relative z-10 w-[38px] h-[38px] rounded-full bg-white/15 border border-white/30 text-white flex items-center justify-center shrink-0">
                        <Icon className="w-[16px] h-[16px]" strokeWidth={2} />
                      </span>
                      <div className="pt-[1px] min-w-0">
                        <p className="text-[14.5px] font-semibold text-white leading-snug">
                          {title}
                        </p>
                        <p className="text-[12.5px] text-white/75 mt-[2px]">
                          {subtitle}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="bg-white/10 border border-white/15 rounded-2xl p-[16px] mt-[32px] flex items-start gap-[10px]">
                  <Lock className="w-[15px] h-[15px] text-white/85 shrink-0 mt-[2px]" />
                  <p className="text-[12.5px] leading-relaxed text-white/85">
                    All employer briefs are handled strictly confidentially and
                    matched against ethical, zero-fee recruitment standards.
                  </p>
                </div>
              </div>
            </aside>

            {/* Right Spacious Form Panel */}
            <div className="lg:col-span-8 bg-white flex flex-col justify-between">
              {submitted ? (
                <div className="p-[32px] sm:p-[56px] flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-[68px] h-[68px] rounded-full bg-[#EEF0FF] text-[#4B4AEF] flex items-center justify-center mb-[20px] ring-8 ring-[#EEF0FF]/60">
                    <CheckCircle2 className="w-[34px] h-[34px]" />
                  </div>
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#4B4AEF] bg-[#EEF0FF] px-[12px] py-[4px] rounded-full">
                    Mandate Submitted
                  </span>
                  <h2 className="font-heading text-[26px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#161822] mt-[14px]">
                    Requisition Received
                  </h2>
                  <p className="text-[14.5px] text-[#525874] max-w-[500px] mt-[10px] leading-relaxed">
                    Requisition Received — Our recruitment team will review your
                    requirements for{" "}
                    <span className="font-semibold text-[#161822]">
                      {form.jobTitle}
                    </span>{" "}
                    ({form.companyName}) and reach out shortly.
                  </p>

                  <div className="mt-[30px] flex flex-wrap items-center justify-center gap-[12px]">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center justify-center gap-[8px] rounded-xl bg-[#4B4AEF] hover:bg-[#3D3CE0] text-white px-[26px] py-[11px] text-[13.5px] font-semibold shadow-[0_8px_20px_-6px_rgba(75,74,239,0.5)] transition-all cursor-pointer"
                    >
                      Submit Another Request
                    </button>
                    <Link
                      href="/"
                      className="inline-flex items-center justify-center rounded-xl border border-[#D4D8E6] bg-white hover:border-[#4B4AEF] hover:text-[#4B4AEF] text-[#4A5068] px-[22px] py-[11px] text-[13.5px] font-semibold transition-all"
                    >
                      Return Home
                    </Link>
                  </div>
                </div>
              ) : (
                <form
                  noValidate
                  onSubmit={(e) => void handleSubmit(e)}
                  className="flex flex-col flex-1 justify-between"
                >
                  {/* Visually hidden honeypot field */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-0 w-0 overflow-hidden opacity-0"
                  >
                    <label htmlFor="hire-companyFax">Company Fax</label>
                    <input
                      id="hire-companyFax"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="px-[28px] sm:px-[44px] py-[32px] sm:py-[38px] space-y-[30px]">
                    {/* ============================================== */}
                    {/* 01 · Company & Contact Information              */}
                    {/* ============================================== */}
                    <div>
                      <div className="flex items-center gap-[8px] mb-[16px]">
                        <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#4B4AEF] bg-[#EEF0FF] px-[9px] py-[3px] rounded-md">
                          01
                        </span>
                        <h3 className="font-heading text-[15.5px] font-semibold text-[#161822]">
                          Company &amp; Contact Information
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
                        {/* Company Name */}
                        <div>
                          <label htmlFor="hire-companyName" className={labelClass}>
                            Company Name <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <input
                            id="hire-companyName"
                            type="text"
                            disabled={isSubmitting}
                            value={form.companyName}
                            onChange={(e) => updateField("companyName", e.target.value)}
                            placeholder="Acme Technologies Pvt. Ltd."
                            className={getInputClassName(Boolean(errors.companyName))}
                          />
                          {errors.companyName && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.companyName}
                            </p>
                          )}
                        </div>

                        {/* Contact Person */}
                        <div>
                          <label htmlFor="hire-contactPerson" className={labelClass}>
                            Contact Person Name{" "}
                            <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <input
                            id="hire-contactPerson"
                            type="text"
                            disabled={isSubmitting}
                            value={form.contactPerson}
                            onChange={(e) =>
                              updateField("contactPerson", e.target.value)
                            }
                            placeholder="Priya Nair"
                            className={getInputClassName(
                              Boolean(errors.contactPerson)
                            )}
                          />
                          {errors.contactPerson && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.contactPerson}
                            </p>
                          )}
                        </div>

                        {/* Work Email */}
                        <div>
                          <label htmlFor="hire-businessEmail" className={labelClass}>
                            Work Email <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <input
                            id="hire-businessEmail"
                            type="email"
                            disabled={isSubmitting}
                            value={form.businessEmail}
                            onChange={(e) =>
                              updateField("businessEmail", e.target.value)
                            }
                            placeholder="hiring@company.com"
                            className={getInputClassName(
                              Boolean(errors.businessEmail)
                            )}
                          />
                          {errors.businessEmail && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.businessEmail}
                            </p>
                          )}
                        </div>

                        {/* Phone */}
                        <div>
                          <label htmlFor="hire-phone" className={labelClass}>
                            Phone / WhatsApp Number{" "}
                            <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <input
                            id="hire-phone"
                            type="tel"
                            disabled={isSubmitting}
                            value={form.phone}
                            onChange={(e) => updateField("phone", e.target.value)}
                            placeholder="+91 98765 43210"
                            className={getInputClassName(Boolean(errors.phone))}
                          />
                          {errors.phone && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.phone}
                            </p>
                          )}
                        </div>

                        {/* Company Website (Optional) */}
                        <div className="md:col-span-2">
                          <label htmlFor="hire-websiteUrl" className={labelClass}>
                            Company Website {optionalHint}
                          </label>
                          <input
                            id="hire-websiteUrl"
                            type="url"
                            disabled={isSubmitting}
                            value={form.websiteUrl}
                            onChange={(e) =>
                              updateField("websiteUrl", e.target.value)
                            }
                            placeholder="https://company.com"
                            className={getInputClassName(false)}
                          />
                        </div>
                      </div>
                    </div>

                    {/* ============================================== */}
                    {/* 02 · Role & Hiring Details                      */}
                    {/* ============================================== */}
                    <div className="pt-[24px] border-t border-[#EEF0F6]">
                      <div className="flex items-center gap-[8px] mb-[16px]">
                        <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#4B4AEF] bg-[#EEF0FF] px-[9px] py-[3px] rounded-md">
                          02
                        </span>
                        <h3 className="font-heading text-[15.5px] font-semibold text-[#161822]">
                          Role &amp; Hiring Details
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
                        {/* Job Title */}
                        <div>
                          <label htmlFor="hire-jobTitle" className={labelClass}>
                            Job Role / Position Title{" "}
                            <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <input
                            id="hire-jobTitle"
                            type="text"
                            disabled={isSubmitting}
                            value={form.jobTitle}
                            onChange={(e) =>
                              updateField("jobTitle", e.target.value)
                            }
                            placeholder="Senior Full-Stack Engineer"
                            className={getInputClassName(
                              Boolean(errors.jobTitle)
                            )}
                          />
                          {errors.jobTitle && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.jobTitle}
                            </p>
                          )}
                        </div>

                        {/* Openings Count */}
                        <div>
                          <label
                            htmlFor="hire-openingsCount"
                            className={labelClass}
                          >
                            Number of Openings{" "}
                            <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <input
                            id="hire-openingsCount"
                            type="number"
                            min={1}
                            max={10000}
                            disabled={isSubmitting}
                            value={form.openingsCount}
                            onChange={(e) =>
                              updateField("openingsCount", e.target.value)
                            }
                            placeholder="1"
                            className={getInputClassName(
                              Boolean(errors.openingsCount)
                            )}
                          />
                          {errors.openingsCount && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.openingsCount}
                            </p>
                          )}
                        </div>

                        {/* Industry */}
                        <div>
                          <label htmlFor="hire-industry" className={labelClass}>
                            Industry <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <select
                            id="hire-industry"
                            disabled={isSubmitting}
                            value={form.industry}
                            onChange={(e) =>
                              updateField("industry", e.target.value)
                            }
                            className={getInputClassName(
                              Boolean(errors.industry)
                            )}
                          >
                            <option value="">Select industry...</option>
                            {INDUSTRY_OPTIONS.map((ind) => (
                              <option key={ind} value={ind}>
                                {ind}
                              </option>
                            ))}
                          </select>
                          {errors.industry && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.industry}
                            </p>
                          )}
                        </div>

                        {/* Location */}
                        <div>
                          <label htmlFor="hire-location" className={labelClass}>
                            Job Location{" "}
                            <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <input
                            id="hire-location"
                            type="text"
                            disabled={isSubmitting}
                            value={form.location}
                            onChange={(e) =>
                              updateField("location", e.target.value)
                            }
                            placeholder="Bengaluru, Karnataka"
                            className={getInputClassName(
                              Boolean(errors.location)
                            )}
                          />
                          {errors.location && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.location}
                            </p>
                          )}
                        </div>

                        {/* Work Mode — Pill Selector */}
                        <div className="md:col-span-2">
                          <label className={labelClass}>
                            Work Mode <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <PillSelector
                            id="hire-workMode"
                            options={WORK_MODE_OPTIONS}
                            value={form.workMode}
                            onChange={(val) => updateField("workMode", val)}
                            disabled={isSubmitting}
                            hasError={Boolean(errors.workMode)}
                          />
                          {errors.workMode && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.workMode}
                            </p>
                          )}
                        </div>

                        {/* Experience Range */}
                        <div>
                          <label
                            htmlFor="hire-experienceRange"
                            className={labelClass}
                          >
                            Experience Level{" "}
                            <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <select
                            id="hire-experienceRange"
                            disabled={isSubmitting}
                            value={form.experienceRange}
                            onChange={(e) =>
                              updateField("experienceRange", e.target.value)
                            }
                            className={getInputClassName(
                              Boolean(errors.experienceRange)
                            )}
                          >
                            <option value="">Select experience level...</option>
                            {EXPERIENCE_RANGE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          {errors.experienceRange && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.experienceRange}
                            </p>
                          )}
                        </div>

                        {/* Education Qualification */}
                        <div>
                          <label
                            htmlFor="hire-educationQualification"
                            className={labelClass}
                          >
                            Education Qualification{" "}
                            <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <select
                            id="hire-educationQualification"
                            disabled={isSubmitting}
                            value={form.educationQualification}
                            onChange={(e) =>
                              updateField(
                                "educationQualification",
                                e.target.value
                              )
                            }
                            className={getInputClassName(
                              Boolean(errors.educationQualification)
                            )}
                          >
                            <option value="">Select qualification...</option>
                            {EDUCATION_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          {errors.educationQualification && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.educationQualification}
                            </p>
                          )}
                        </div>

                        {/* Budget Range (Optional) */}
                        <div className="md:col-span-2">
                          <label
                            htmlFor="hire-budgetRange"
                            className={labelClass}
                          >
                            Target CTC / Budget Range {optionalHint}
                          </label>
                          <input
                            id="hire-budgetRange"
                            type="text"
                            disabled={isSubmitting}
                            value={form.budgetRange}
                            onChange={(e) =>
                              updateField("budgetRange", e.target.value)
                            }
                            placeholder="₹8–12 LPA or Confidential"
                            className={getInputClassName(false)}
                          />
                        </div>

                        {/* Mandatory Skills — Chip Input */}
                        <div className="md:col-span-2">
                          <label className={labelClass}>
                            Mandatory Skills{" "}
                            <span className="text-[#4B4AEF]">*</span>
                            <span className="text-[11.5px] font-normal text-[#9CA3B8] ml-[4px]">
                              (press Enter or comma to add)
                            </span>
                          </label>
                          <SkillChipInput
                            id="hire-mandatorySkills"
                            skills={form.mandatorySkills}
                            onChange={(next) =>
                              updateField("mandatorySkills", next)
                            }
                            disabled={isSubmitting}
                            hasError={Boolean(errors.mandatorySkills)}
                          />
                          {errors.mandatorySkills && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.mandatorySkills}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ============================================== */}
                    {/* 03 · Timeline, JD & Consent                    */}
                    {/* ============================================== */}
                    <div className="pt-[24px] border-t border-[#EEF0F6]">
                      <div className="flex items-center gap-[8px] mb-[16px]">
                        <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#4B4AEF] bg-[#EEF0FF] px-[9px] py-[3px] rounded-md">
                          03
                        </span>
                        <h3 className="font-heading text-[15.5px] font-semibold text-[#161822]">
                          Timeline, JD &amp; Consent
                        </h3>
                      </div>

                      <div className="space-y-[16px]">
                        {/* Hiring Timeline — Pill Selector */}
                        <div>
                          <label className={labelClass}>
                            Hiring Urgency / Timeline{" "}
                            <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <PillSelector
                            id="hire-hiringTimeline"
                            options={HIRING_URGENCY_OPTIONS}
                            value={form.hiringTimeline}
                            onChange={(val) =>
                              updateField("hiringTimeline", val)
                            }
                            disabled={isSubmitting}
                            hasError={Boolean(errors.hiringTimeline)}
                          />
                          {errors.hiringTimeline && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.hiringTimeline}
                            </p>
                          )}
                        </div>

                        {/* Job Description Textarea */}
                        <div>
                          <label
                            htmlFor="hire-jobDescription"
                            className={labelClass}
                          >
                            Job Description / Requirements{" "}
                            <span className="text-[#4B4AEF]">*</span>
                          </label>
                          <textarea
                            id="hire-jobDescription"
                            rows={4}
                            disabled={isSubmitting}
                            value={form.jobDescription}
                            onChange={(e) =>
                              updateField("jobDescription", e.target.value)
                            }
                            placeholder="Outline the role responsibilities, required qualifications, shift timings, and any specific notes for our recruiters…"
                            className={getTextareaClassName(
                              Boolean(errors.jobDescription)
                            )}
                          />
                          {errors.jobDescription && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {errors.jobDescription}
                            </p>
                          )}
                        </div>

                        {/* JD File Upload (Optional) */}
                        <div>
                          <label className={labelClass}>
                            <FileText className="w-[14px] h-[14px] inline-block mr-[5px] -mt-[2px]" />
                            Upload Job Description {optionalHint}
                          </label>

                          {jdFile ? (
                            <div className="flex items-center gap-[10px] bg-[#FAFBFD] border border-[#DCE0EC] rounded-xl px-[14px] py-[10px]">
                              <FileText className="w-[18px] h-[18px] text-[#4B4AEF] shrink-0" />
                              <span className="text-[13.5px] text-[#161822] truncate flex-1">
                                {jdFile.name}
                              </span>
                              <span className="text-[12px] text-[#9CA3B8] shrink-0">
                                {(jdFile.size / 1024).toFixed(0)} KB
                              </span>
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => {
                                  cleanupPendingJd(jdUpload);
                                  setJdFile(null);
                                  setJdUpload(null);
                                  setJdError(null);
                                  if (jdInputRef.current)
                                    jdInputRef.current.value = "";
                                }}
                                className="text-[#9CA3B8] hover:text-red-500 transition-colors cursor-pointer"
                                aria-label="Remove JD file"
                              >
                                <X className="w-[16px] h-[16px]" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isSubmitting}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                if (isSubmitting) {
                                  e.preventDefault();
                                  return;
                                }
                                handleJdDrop(e);
                              }}
                              onClick={() => jdInputRef.current?.click()}
                              className="w-full border-2 border-dashed border-[#DCE0EC] hover:border-[#4B4AEF]/40 focus:outline-none focus-visible:border-[#4B4AEF] focus-visible:ring-4 focus-visible:ring-[#4B4AEF]/10 rounded-xl px-[20px] py-[20px] flex flex-col items-center justify-center text-center cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors bg-[#FAFBFD] hover:bg-[#EEF0FF]/30"
                            >
                              <Upload className="w-[22px] h-[22px] text-[#9CA3B8] mb-[6px]" />
                              <p className="text-[13px] text-[#525874]">
                                Drag &amp; drop or{" "}
                                <span className="text-[#4B4AEF] font-medium">
                                  click to browse
                                </span>
                              </p>
                              <p className="text-[11.5px] text-[#9CA3B8] mt-[2px]">
                                PDF, DOC, DOCX — Max 5 MB
                              </p>
                            </button>
                          )}

                          <input
                            ref={jdInputRef}
                            type="file"
                            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            className="hidden"
                            onChange={(e) =>
                              handleJdSelect(e.target.files?.[0] ?? null)
                            }
                          />

                          {jdError && (
                            <p className="text-[12px] text-red-600 mt-[5px]">
                              {jdError}
                            </p>
                          )}
                        </div>

                        {/* Consent Checkbox */}
                        <div className="pt-[8px]">
                          <label
                            htmlFor="hire-consentConfirmed"
                            className="flex items-start gap-[10px] cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              id="hire-consentConfirmed"
                              disabled={isSubmitting}
                              checked={form.consentConfirmed}
                              onChange={(e) =>
                                updateField(
                                  "consentConfirmed",
                                  e.target.checked
                                )
                              }
                              className="mt-[3px] w-[16px] h-[16px] rounded border-[#DCE0EC] text-[#4B4AEF] focus:ring-[#4B4AEF]/20 cursor-pointer"
                            />
                            <span className="text-[13px] text-[#525874] leading-relaxed">
                              I confirm that this is a genuine hiring
                              requirement and authorize Virtus HR Solutions to
                              contact me regarding candidate shortlists.{" "}
                              <span className="text-[#4B4AEF]">*</span>
                            </span>
                          </label>
                          {errors.consentConfirmed && (
                            <p className="text-[12px] text-red-600 mt-[5px] ml-[26px]">
                              {errors.consentConfirmed}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-[10px] rounded-xl bg-red-50 border border-red-200/80 px-[16px] py-[12px] text-[13px] text-red-700"
                      >
                        <AlertCircle className="w-[16px] h-[16px] shrink-0 mt-[2px]" />
                        <span>{submitError}</span>
                      </div>
                    )}
                  </div>

                  {/* Bottom Submit Footer */}
                  <div className="px-[28px] sm:px-[44px] py-[20px] bg-[#FAFBFD] border-t border-[#EEF0F6] flex flex-col sm:flex-row items-center justify-between gap-[14px]">
                    <p className="text-[12.5px] text-[#7C8299]">
                      Zero candidate fees &middot; Dedicated recruitment
                      consultant response
                    </p>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-[8px] rounded-xl bg-[#4B4AEF] hover:bg-[#3D3CE0] disabled:opacity-75 disabled:cursor-not-allowed text-white px-[28px] py-[11px] text-[14px] font-semibold shadow-[0_8px_20px_-6px_rgba(75,74,239,0.5)] transition-all cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-[15px] h-[15px] animate-spin" />
                          <span>Submitting Requisition...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Requisition</span>
                          <ArrowRight className="w-[15px] h-[15px]" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Curtain Reveal Footer */}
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
