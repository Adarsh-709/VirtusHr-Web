"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Save,
  X,
} from "lucide-react";
import { CandidateStatusBadge } from "@/components/admin/StatusBadge";
import {
  CANDIDATE_STATUSES,
  formatAdminDate,
  formatCandidateLocation,
  getInitials,
  getResumeFormatLabel,
} from "@/components/admin/adminStyles";
import { getSignedDocumentUrlAction } from "@/lib/actions/portalActions";
import { EASE_OUT_QUINT } from "@/lib/motion";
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
  const [openingResume, setOpeningResume] = useState(false);
  const [downloadingResume, setDownloadingResume] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  useEffect(() => {
    setDraftNotes(candidate?.adminNotes ?? "");
  }, [candidate?.id, candidate?.adminNotes]);

  useEffect(() => {
    setSavingStatus(false);
    setStatusSaved(false);
    setSavingNotes(false);
    setNotesSaved(false);
    setActionError(null);
    setOpeningResume(false);
    setDownloadingResume(false);
    setResumeError(null);
  }, [candidate?.id]);

  useEffect(() => {
    if (!candidate) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [candidate, onClose]);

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

  const handleOpenResume = async () => {
    if (!candidate?.resumeUrl || openingResume) return;
    setResumeError(null);
    setOpeningResume(true);

    // Open blank tab synchronously on click so popup blockers permit navigation after async await.
    const previewWindow = window.open("", "_blank");
    if (previewWindow) {
      previewWindow.opener = null;
      try {
        previewWindow.document.title = "Opening resume...";
      } catch {
        // Ignore cross-context title restrictions.
      }
    }

    try {
      const result = await getSignedDocumentUrlAction(candidate.resumeUrl);
      if (!result.success) {
        previewWindow?.close();
        setResumeError(result.error);
        return;
      }

      if (previewWindow && !previewWindow.closed) {
        previewWindow.location.replace(result.url);
      } else {
        window.open(result.url, "_blank", "noopener,noreferrer");
      }
    } catch {
      previewWindow?.close();
      setResumeError("Unable to open resume right now. Please try again.");
    } finally {
      setOpeningResume(false);
    }
  };

  const handleDownloadResume = async () => {
    if (!candidate?.resumeUrl || downloadingResume) return;
    setResumeError(null);
    setDownloadingResume(true);

    try {
      const result = await getSignedDocumentUrlAction(candidate.resumeUrl);
      if (!result.success) {
        setResumeError(result.error);
        return;
      }

      const downloadName =
        candidate.resumeFileName?.trim() ||
        `${candidate.fullName.toLowerCase().replace(/\s+/g, "-") || "candidate"}-resume`;

      try {
        const response = await fetch(result.url);
        if (!response.ok) throw new Error("Download fetch failed");
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = blobUrl;
        anchor.download = downloadName;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(blobUrl);
      } catch {
        const fallbackAnchor = document.createElement("a");
        fallbackAnchor.href = result.url;
        fallbackAnchor.download = downloadName;
        fallbackAnchor.target = "_blank";
        fallbackAnchor.rel = "noopener noreferrer";
        document.body.appendChild(fallbackAnchor);
        fallbackAnchor.click();
        fallbackAnchor.remove();
      }
    } catch {
      setResumeError("Unable to download resume right now. Please try again.");
    } finally {
      setDownloadingResume(false);
    }
  };

  return (
    <AnimatePresence>
      {candidate && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Candidate profile for ${candidate.fullName}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[3px]"
          />

          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, x: 28, scale: 0.985 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.985 }}
            transition={{ duration: 0.2, ease: EASE_OUT_QUINT }}
            className="fixed inset-0 sm:inset-y-3 sm:right-3 sm:left-auto z-10 w-full sm:max-w-[680px] max-w-2xl bg-white dark:bg-[#141417] sm:rounded-2xl sm:border sm:border-zinc-200 dark:sm:border-zinc-800/90 shadow-2xl flex flex-col overflow-hidden text-zinc-950 dark:text-zinc-100 transition-all duration-200"
          >
            {/* 1. Solid Sticky Header */}
            <div className="sticky top-0 z-10 bg-white dark:bg-[#141417] border-b border-zinc-200 dark:border-zinc-800/80 px-6 py-5 flex items-start justify-between gap-4 shrink-0">
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[15px] font-semibold flex items-center justify-center border border-indigo-100 dark:border-indigo-500/30 shrink-0">
                  {getInitials(candidate.fullName)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-heading text-xl font-semibold text-zinc-950 dark:text-white leading-tight">
                      {candidate.fullName}
                    </h2>
                    <CandidateStatusBadge status={candidate.status} />
                  </div>
                  <p className="text-[14px] text-zinc-500 dark:text-zinc-400 mt-1">
                    {candidate.currentJobTitle}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    <span className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Applied {formatAdminDate(candidate.appliedDate)}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-zinc-300 dark:text-zinc-700"
                    >
                      &middot;
                    </span>
                    <select
                      value={candidate.status}
                      disabled={savingStatus}
                      onChange={(e) =>
                        void handleStatusChange(
                          e.target.value as CandidateStatus
                        )
                      }
                      aria-label={`Change pipeline status for ${candidate.fullName}`}
                      className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-1 text-[12.5px] font-medium text-zinc-950 dark:text-zinc-100 disabled:opacity-60 focus:outline-none focus:border-indigo-500"
                    >
                      {CANDIDATE_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          Status: {status}
                        </option>
                      ))}
                    </select>
                    {savingStatus && (
                      <span className="text-[12px] text-zinc-400 dark:text-zinc-500">
                        Saving...
                      </span>
                    )}
                    {statusSaved && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-700 dark:text-emerald-400">
                        <Check className="w-3.5 h-3.5" />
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
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
              >
                <X className="w-[18px] h-[18px]" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto subtle-scroll px-6 py-6 space-y-6 bg-white dark:bg-[#141417]">
              {actionError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-rose-500/10 border border-red-200/80 dark:border-rose-500/30 px-3.5 py-2.5 text-[13px] text-red-700 dark:text-rose-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              {/* 2. Personal Information */}
              <section className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/70">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3.5">
                  Personal Information
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  <div className="min-w-0">
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Email
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100 truncate">
                      <a
                        href={`mailto:${candidate.email}`}
                        className="hover:text-[#4B4AEF] dark:hover:text-indigo-400 transition-colors"
                      >
                        {candidate.email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Mobile Number
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      <a
                        href={`tel:${candidate.phone.replace(/\s+/g, "")}`}
                        className="hover:text-[#4B4AEF] dark:hover:text-indigo-400 transition-colors"
                      >
                        {candidate.phone}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Current City &amp; State
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {formatCandidateLocation(candidate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Nationality
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {candidate.nationality}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* 3. Professional Details */}
              <section className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/70">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3.5">
                  Professional Details
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Total Work Experience
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {candidate.totalExperience}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Current Industry
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {candidate.industry}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Highest Qualification
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {candidate.highestQualification || "Not specified"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5">
                  <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mb-2">
                    Key Skills
                  </p>
                  {candidate.keySkills.length === 0 ? (
                    <p className="text-[13px] text-zinc-400 dark:text-zinc-500">
                      None specified
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {candidate.keySkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800/90 text-zinc-700 dark:text-zinc-300 text-[12.5px] font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* 4. Job Preferences */}
              <section className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/70">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3.5">
                  Job Preferences
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 items-start">
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Preferred Industry
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {candidate.preferredIndustry}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Availability
                    </dt>
                    <dd className="mt-1">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[12.5px] font-medium">
                        {candidate.availability}
                      </span>
                    </dd>
                  </div>
                </dl>
              </section>

              {/* 5. Resume & Recruitment Consent */}
              <section className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/70 space-y-3.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Resume &amp; Recruitment Consent
                </h3>

                {!candidate.resumeUrl ? (
                  <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/70 px-4 py-4 text-[13px] text-zinc-500 dark:text-zinc-400">
                    No resume file attached
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/90 dark:bg-zinc-900/70 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 flex items-center justify-center shrink-0">
                          <FileText className="w-[18px] h-[18px]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-zinc-950 dark:text-zinc-100 truncate">
                            {candidate.resumeFileName ?? "Candidate Resume"}
                          </p>
                          <p className="text-[12px] text-zinc-500 dark:text-zinc-400">
                            {candidate.resumeFileName
                              ? getResumeFormatLabel(candidate.resumeFileName)
                              : "CV"}
                            {candidate.resumeFileSize
                              ? ` · ${candidate.resumeFileSize}`
                              : " · Supabase Storage"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={openingResume}
                          onClick={() => void handleOpenResume()}
                          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#5B5BF0] hover:bg-[#4B4AEF] disabled:opacity-70 disabled:cursor-not-allowed text-white text-[12.5px] font-medium transition-colors cursor-pointer"
                        >
                          {openingResume ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Preparing link...</span>
                            </>
                          ) : (
                            <>
                              <span>Open Resume</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={downloadingResume}
                          onClick={() => void handleDownloadResume()}
                          aria-label="Download Resume"
                          title="Download Resume"
                          className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-70 disabled:cursor-not-allowed text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
                        >
                          {downloadingResume ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Download className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {resumeError && (
                      <div
                        role="alert"
                        className="flex items-center gap-1.5 text-[12.5px] text-red-600 dark:text-rose-400 px-0.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{resumeError}</span>
                      </div>
                    )}
                  </div>
                )}

                {candidate.consentConfirmed && (
                  <p className="flex items-center gap-1.5 text-[12.5px] text-zinc-500 dark:text-zinc-400">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>
                      Recruitment contact consent confirmed on{" "}
                      {formatAdminDate(candidate.appliedDate)}
                    </span>
                  </p>
                )}
              </section>

              {/* 6. Admin Notes */}
              <form onSubmit={handleSaveNotes} className="space-y-3">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="drawer-candidate-notes"
                    className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                  >
                    Admin Notes
                  </label>
                  {savingNotes && (
                    <span className="text-[12px] text-zinc-400 dark:text-zinc-500">
                      Saving...
                    </span>
                  )}
                  {notesSaved && (
                    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-700 dark:text-emerald-400">
                      <Check className="w-3.5 h-3.5" />
                      Saved
                    </span>
                  )}
                </div>
                <textarea
                  id="drawer-candidate-notes"
                  rows={4}
                  maxLength={5000}
                  value={draftNotes}
                  onChange={(e) => {
                    setDraftNotes(e.target.value);
                    if (notesSaved) setNotesSaved(false);
                  }}
                  placeholder="Add screening notes, notice period, or client interview feedback..."
                  className="w-full min-h-[110px] rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-3.5 text-[14px] leading-relaxed text-zinc-950 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-500 resize-none"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11.5px] text-zinc-400 dark:text-zinc-500 tabular-nums">
                    {draftNotes.length} / 5000
                  </span>
                  <button
                    type="submit"
                    disabled={savingNotes}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 hover:bg-[#4B4AEF] dark:hover:bg-indigo-600 disabled:opacity-60 text-[#4B4AEF] dark:text-indigo-300 hover:text-white dark:hover:text-white text-[13px] font-semibold transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingNotes ? "Saving..." : "Save Notes"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
