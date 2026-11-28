"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ExternalLink,
  FileText,
  Save,
  X,
} from "lucide-react";
import SlideOverOverlay from "@/components/admin/SlideOverOverlay";
import { CandidateStatusBadge } from "@/components/admin/StatusBadge";
import {
  CANDIDATE_STATUSES,
  formatAdminDate,
  getInitials,
  getResumeFormatLabel,
} from "@/components/admin/adminStyles";
import type {
  Candidate,
  CandidateStatus,
  PortalMutationResult,
} from "@/types/admin";

interface CandidateDetailDrawerProps {
  candidate: Candidate | null;
  onClose: () => void;
  onUpdateStatus: (
    id: string,
    status: CandidateStatus
  ) => Promise<PortalMutationResult>;
  onSaveNotes: (id: string, notes: string) => Promise<PortalMutationResult>;
}

export default function CandidateDetailDrawer({
  candidate,
  onClose,
  onUpdateStatus,
  onSaveNotes,
}: CandidateDetailDrawerProps) {
  const [draftNotes, setDraftNotes] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusSaved, setStatusSaved] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setDraftNotes(candidate?.adminNotes ?? "");
    setSavingStatus(false);
    setStatusSaved(false);
    setSavingNotes(false);
    setNotesSaved(false);
    setActionError(null);
  }, [candidate?.id, candidate?.adminNotes]);

  const handleStatusChange = async (nextStatus: CandidateStatus) => {
    if (!candidate || savingStatus) return;
    setActionError(null);
    setStatusSaved(false);
    setSavingStatus(true);
    const result = await onUpdateStatus(candidate.id, nextStatus);
    setSavingStatus(false);

    if (result.success) {
      setStatusSaved(true);
      window.setTimeout(() => setStatusSaved(false), 2000);
    } else {
      setActionError(result.error ?? "Failed to update candidate status.");
    }
  };

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidate || savingNotes) return;
    setActionError(null);
    setNotesSaved(false);
    setSavingNotes(true);
    const result = await onSaveNotes(candidate.id, draftNotes.trim());
    setSavingNotes(false);

    if (result.success) {
      setNotesSaved(true);
      window.setTimeout(() => setNotesSaved(false), 2200);
    } else {
      setActionError(result.error ?? "Failed to save candidate notes.");
    }
  };

  return (
    <SlideOverOverlay
      open={Boolean(candidate)}
      onClose={onClose}
      maxWidthClass="max-w-[560px]"
      ariaLabel={
        candidate
          ? `Candidate profile for ${candidate.fullName}`
          : "Candidate profile"
      }
    >
      {candidate && (
        <>
          {/* 1. Header */}
          <div className="px-[24px] py-[18px] border-b border-[#ECEEF4] flex items-start justify-between gap-[14px] bg-white shrink-0">
            <div className="flex items-start gap-[14px] min-w-0">
              <div className="w-[48px] h-[48px] rounded-full bg-[#F2F3FF] text-[#4B4AEF] text-[15px] font-semibold flex items-center justify-center border border-[#E4E7FF] shrink-0">
                {getInitials(candidate.fullName)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-[8px]">
                  <h2 className="font-heading text-[17px] font-bold text-[#161822]">
                    {candidate.fullName}
                  </h2>
                  <CandidateStatusBadge status={candidate.status} />
                </div>
                <p className="text-[13px] text-[#7C8299] mt-[2px]">
                  {candidate.currentJobTitle}
                </p>
                <div className="mt-[8px] flex flex-wrap items-center gap-[10px]">
                  <span className="text-[11.5px] text-[#9AA0B5]">
                    Applied {formatAdminDate(candidate.appliedDate)}
                  </span>
                  <span aria-hidden="true" className="text-[#DCE0EB]">
                    &middot;
                  </span>
                  <select
                    value={candidate.status}
                    disabled={savingStatus}
                    onChange={(e) =>
                      void handleStatusChange(e.target.value as CandidateStatus)
                    }
                    aria-label={`Change pipeline status for ${candidate.fullName}`}
                    className="rounded-lg border border-[#E5E8F0] bg-[#FAFBFD] px-[10px] py-[4px] text-[12px] font-medium text-[#161822] disabled:opacity-60 focus:outline-none focus:border-[#4B4AEF]"
                  >
                    {CANDIDATE_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        Status: {status}
                      </option>
                    ))}
                  </select>
                  {savingStatus && (
                    <span className="text-[11.5px] text-[#8E95AA]">
                      Saving...
                    </span>
                  )}
                  {statusSaved && (
                    <span className="inline-flex items-center gap-[4px] text-[11.5px] font-medium text-[#1F7A4D]">
                      <Check className="w-[12px] h-[12px]" />
                      Saved
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close candidate profile"
              className="p-[6px] rounded-lg text-[#8E95AA] hover:text-[#161822] hover:bg-[#F7F8FC] transition-colors shrink-0"
            >
              <X className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto subtle-scroll p-[24px] space-y-[22px] bg-white">
            {actionError && (
              <div
                role="alert"
                className="flex items-center gap-[8px] rounded-xl bg-red-50 border border-red-200/80 px-[14px] py-[10px] text-[12.5px] text-red-700"
              >
                <AlertCircle className="w-[15px] h-[15px] shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {/* 2. Personal Information */}
            <section className="pb-[20px] border-b border-[#ECEEF4]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5] mb-[12px]">
                Personal Information
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[14px]">
                <div className="min-w-0">
                  <dt className="text-[11.5px] text-[#8E95AA]">Email</dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822] truncate">
                    <a
                      href={`mailto:${candidate.email}`}
                      className="hover:text-[#4B4AEF] transition-colors"
                    >
                      {candidate.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Mobile Number
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    <a
                      href={`tel:${candidate.phone.replace(/\s+/g, "")}`}
                      className="hover:text-[#4B4AEF] transition-colors"
                    >
                      {candidate.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Current City &amp; State
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {candidate.currentCityState}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">Nationality</dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {candidate.nationality}
                  </dd>
                </div>
              </dl>
            </section>

            {/* 3. Professional Details */}
            <section className="pb-[20px] border-b border-[#ECEEF4]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5] mb-[12px]">
                Professional Details
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[14px]">
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Total Work Experience
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {candidate.totalExperience}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Current Industry
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {candidate.industry}
                  </dd>
                </div>
              </dl>

              <div className="mt-[14px]">
                <p className="text-[11.5px] text-[#8E95AA] mb-[8px]">
                  Key Skills
                </p>
                {candidate.keySkills.length === 0 ? (
                  <p className="text-[12.5px] text-[#9AA0B5]">None specified</p>
                ) : (
                  <div className="flex flex-wrap gap-[6px]">
                    {candidate.keySkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-[10px] py-[4px] rounded-md bg-[#F5F6FA] text-[#52586D] text-[12px] font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 4. Job Preferences */}
            <section className="pb-[20px] border-b border-[#ECEEF4]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5] mb-[12px]">
                Job Preferences
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[12px] items-start">
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Preferred Industry
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {candidate.preferredIndustry}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Availability
                  </dt>
                  <dd className="mt-[4px]">
                    <span className="inline-flex items-center px-[10px] py-[3px] rounded-full bg-[#F3F4FF] text-[#4B4AEF] text-[12px] font-medium">
                      {candidate.availability}
                    </span>
                  </dd>
                </div>
              </dl>
            </section>

            {/* 5. Resume & Recruitment Consent */}
            <section className="pb-[20px] border-b border-[#ECEEF4] space-y-[12px]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5]">
                Resume &amp; Recruitment Consent
              </h3>

              {candidate.resumeUrl ? (
                <div className="rounded-xl border border-[#ECEEF4] bg-[#FAFBFD] p-[14px] flex flex-wrap items-center justify-between gap-[12px]">
                  <div className="flex items-center gap-[10px] min-w-0">
                    <div className="w-[36px] h-[36px] rounded-lg bg-[#F3F4FF] text-[#4B4AEF] flex items-center justify-center shrink-0">
                      <FileText className="w-[16px] h-[16px]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#161822] truncate">
                        {candidate.resumeFileName ?? "Candidate Resume"}
                      </p>
                      <p className="text-[11.5px] text-[#8E95AA]">
                        {candidate.resumeFileName
                          ? getResumeFormatLabel(candidate.resumeFileName)
                          : "CV"}
                        {candidate.resumeFileSize
                          ? ` · ${candidate.resumeFileSize}`
                          : " · Supabase Storage"}
                      </p>
                    </div>
                  </div>

                  <a
                    href={candidate.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-[6px] px-[12px] py-[7px] rounded-lg bg-[#6366F1]/90 hover:bg-[#4B4AEF] text-white text-[12px] font-medium transition-colors shrink-0"
                  >
                    <span>Open Resume</span>
                    <ExternalLink className="w-[13px] h-[13px]" />
                  </a>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#DCE0EB] bg-[#FAFBFD] px-[14px] py-[14px] text-[12.5px] text-[#8E95AA]">
                  No resume file attached
                </div>
              )}

              {candidate.consentConfirmed && (
                <p className="flex items-center gap-[6px] text-[12px] text-[#7C8299]">
                  <CheckCircle2 className="w-[14px] h-[14px] text-[#2EA66B] shrink-0" />
                  <span>
                    Recruitment contact consent confirmed on{" "}
                    {formatAdminDate(candidate.appliedDate)}
                  </span>
                </p>
              )}
            </section>

            {/* 6. Admin Notes */}
            <form onSubmit={handleSaveNotes} className="space-y-[10px]">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="drawer-candidate-notes"
                  className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5]"
                >
                  Admin Notes
                </label>
                {savingNotes && (
                  <span className="text-[12px] text-[#8E95AA]">Saving...</span>
                )}
                {notesSaved && (
                  <span className="inline-flex items-center gap-[4px] text-[12px] font-medium text-[#1F7A4D]">
                    <Check className="w-[13px] h-[13px]" />
                    Saved
                  </span>
                )}
              </div>
              <textarea
                id="drawer-candidate-notes"
                rows={4}
                value={draftNotes}
                onChange={(e) => {
                  setDraftNotes(e.target.value);
                  if (notesSaved) setNotesSaved(false);
                }}
                placeholder="Add screening notes, notice period, or client interview feedback..."
                className="w-full rounded-xl border border-[#E5E8F0] bg-[#FAFBFD] p-[12px] text-[13px] leading-relaxed text-[#161822] placeholder:text-[#9AA0B5] focus:outline-none focus:bg-white focus:border-[#4B4AEF] resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingNotes}
                  className="inline-flex items-center gap-[6px] px-[14px] py-[7px] rounded-lg bg-[#F3F4FF] hover:bg-[#4B4AEF] disabled:opacity-60 text-[#4B4AEF] hover:text-white text-[12.5px] font-semibold transition-colors"
                >
                  <Save className="w-[13px] h-[13px]" />
                  {savingNotes ? "Saving..." : "Save Notes"}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </SlideOverOverlay>
  );
}
