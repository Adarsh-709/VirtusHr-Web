"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Save,
  X,
} from "lucide-react";
import SignedDocumentRow from "@/components/admin/SignedDocumentRow";
import SlideOverOverlay from "@/components/admin/SlideOverOverlay";
import { CandidateStatusBadge } from "@/components/admin/StatusBadge";
import {
  CANDIDATE_STATUSES,
  formatAdminDate,
  formatCandidateLocation,
  getInitials,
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
          <div className="px-[24px] py-[18px] border-b border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-[14px] bg-white dark:bg-[#111113] shrink-0">
            <div className="flex items-start gap-[14px] min-w-0">
              <div className="w-[48px] h-[48px] rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[15px] font-semibold flex items-center justify-center border border-indigo-100 dark:border-indigo-500/30 shrink-0">
                {getInitials(candidate.fullName)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-[8px]">
                  <h2 className="font-heading text-[17px] font-bold text-zinc-950 dark:text-white">
                    {candidate.fullName}
                  </h2>
                  <CandidateStatusBadge status={candidate.status} />
                </div>
                <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-[2px]">
                  {candidate.currentJobTitle}
                </p>
                <div className="mt-[8px] flex flex-wrap items-center gap-[10px]">
                  <span className="text-[11.5px] text-zinc-400 dark:text-zinc-500">
                    Applied {formatAdminDate(candidate.appliedDate)}
                  </span>
                  <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                    &middot;
                  </span>
                  <select
                    value={candidate.status}
                    disabled={savingStatus}
                    onChange={(e) =>
                      void handleStatusChange(e.target.value as CandidateStatus)
                    }
                    aria-label={`Change pipeline status for ${candidate.fullName}`}
                    className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-[10px] py-[4px] text-[12px] font-medium text-zinc-950 dark:text-zinc-100 disabled:opacity-60 focus:outline-none focus:border-indigo-500"
                  >
                    {CANDIDATE_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        Status: {status}
                      </option>
                    ))}
                  </select>
                  {savingStatus && (
                    <span className="text-[11.5px] text-zinc-400 dark:text-zinc-500">
                      Saving...
                    </span>
                  )}
                  {statusSaved && (
                    <span className="inline-flex items-center gap-[4px] text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400">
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
              className="p-[6px] rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
            >
              <X className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto subtle-scroll p-[24px] space-y-[22px] bg-white dark:bg-[#111113]">
            {actionError && (
              <div
                role="alert"
                className="flex items-center gap-[8px] rounded-xl bg-red-50 dark:bg-rose-500/10 border border-red-200/80 dark:border-rose-500/30 px-[14px] py-[10px] text-[12.5px] text-red-700 dark:text-rose-300"
              >
                <AlertCircle className="w-[15px] h-[15px] shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {/* 2. Personal Information */}
            <section className="pb-[20px] border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500 mb-[12px]">
                Personal Information
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[14px]">
                <div className="min-w-0">
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Email
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100 truncate">
                    <a
                      href={`mailto:${candidate.email}`}
                      className="hover:text-[#4B4AEF] dark:hover:text-indigo-400 transition-colors"
                    >
                      {candidate.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Mobile Number
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    <a
                      href={`tel:${candidate.phone.replace(/\s+/g, "")}`}
                      className="hover:text-[#4B4AEF] dark:hover:text-indigo-400 transition-colors"
                    >
                      {candidate.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Current City &amp; State
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {formatCandidateLocation(candidate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Nationality
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {candidate.nationality}
                  </dd>
                </div>
              </dl>
            </section>

            {/* 3. Professional Details */}
            <section className="pb-[20px] border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500 mb-[12px]">
                Professional Details
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[14px]">
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Total Work Experience
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {candidate.totalExperience}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Current Industry
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {candidate.industry}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Highest Qualification
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {candidate.highestQualification || "Not specified"}
                  </dd>
                </div>
              </dl>

              <div className="mt-[14px]">
                <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 mb-[8px]">
                  Key Skills
                </p>
                {candidate.keySkills.length === 0 ? (
                  <p className="text-[12.5px] text-zinc-400 dark:text-zinc-500">
                    None specified
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-[6px]">
                    {candidate.keySkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-[10px] py-[4px] rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[12px] font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 4. Job Preferences */}
            <section className="pb-[20px] border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500 mb-[12px]">
                Job Preferences
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[12px] items-start">
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Preferred Industry
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {candidate.preferredIndustry}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Availability
                  </dt>
                  <dd className="mt-[4px]">
                    <span className="inline-flex items-center px-[10px] py-[3px] rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[12px] font-medium">
                      {candidate.availability}
                    </span>
                  </dd>
                </div>
              </dl>
            </section>

            {/* 5. Resume & Recruitment Consent */}
            <section className="pb-[20px] border-b border-zinc-200 dark:border-zinc-800 space-y-[12px]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
                Resume &amp; Recruitment Consent
              </h3>

              <SignedDocumentRow
                filePath={candidate.resumeUrl}
                fileName={candidate.resumeFileName}
                fallbackTitle="Candidate Resume"
                fallbackFormatLabel="CV"
                fileSize={candidate.resumeFileSize}
                buttonLabel="Open Resume"
                emptyLabel="No resume file attached"
              />

              {candidate.consentConfirmed && (
                <p className="flex items-center gap-[6px] text-[12px] text-zinc-500 dark:text-zinc-400">
                  <CheckCircle2 className="w-[14px] h-[14px] text-emerald-500 shrink-0" />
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
                  className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500"
                >
                  Admin Notes
                </label>
                {savingNotes && (
                  <span className="text-[12px] text-zinc-400 dark:text-zinc-500">
                    Saving...
                  </span>
                )}
                {notesSaved && (
                  <span className="inline-flex items-center gap-[4px] text-[12px] font-medium text-emerald-700 dark:text-emerald-400">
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
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-[12px] text-[13px] leading-relaxed text-zinc-950 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-500 resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingNotes}
                  className="inline-flex items-center gap-[6px] px-[14px] py-[7px] rounded-lg bg-indigo-50 dark:bg-indigo-500/15 hover:bg-[#4B4AEF] dark:hover:bg-indigo-600 disabled:opacity-60 text-[#4B4AEF] dark:text-indigo-300 hover:text-white dark:hover:text-white text-[12.5px] font-semibold transition-colors"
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
