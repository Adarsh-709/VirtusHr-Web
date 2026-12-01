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
import RecommendedCandidatesSection from "@/components/admin/RecommendedCandidatesSection";
import { RecruiterStatusBadge } from "@/components/admin/StatusBadge";
import {
  RECRUITER_STATUSES,
  formatAdminDate,
  formatOpeningsLabel,
  getInitials,
  getResumeFormatLabel,
} from "@/components/admin/adminStyles";
import {
  getRecommendedCandidatesAction,
  getSignedDocumentUrlAction,
} from "@/lib/actions/portalActions";
import type { CandidateRecommendation } from "@/lib/matching/candidateMatcher";
import { EASE_OUT_QUINT } from "@/lib/motion";
import type {
  PortalMutationResult,
  RecruiterRequest,
  RecruiterRequestStatus,
} from "@/types/admin";

interface RequisitionDetailDrawerProps {
  requisition: RecruiterRequest | null;
  onClose: () => void;
  onUpdateStatus: (
    id: string,
    status: RecruiterRequestStatus
  ) => Promise<PortalMutationResult>;
  onSaveNotes: (
    id: string,
    adminNotes: string
  ) => Promise<PortalMutationResult>;
}

function getSafeHttpUrl(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export default function RequisitionDetailDrawer({
  requisition,
  onClose,
  onUpdateStatus,
  onSaveNotes,
}: RequisitionDetailDrawerProps) {
  const [draftNotes, setDraftNotes] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusSaved, setStatusSaved] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [openingJd, setOpeningJd] = useState(false);
  const [downloadingJd, setDownloadingJd] = useState(false);
  const [jdError, setJdError] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<
    CandidateRecommendation[]
  >([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [recsError, setRecsError] = useState<string | null>(null);

  useEffect(() => {
    setDraftNotes(requisition?.adminNotes ?? "");
  }, [requisition?.id, requisition?.adminNotes]);

  useEffect(() => {
    setSavingStatus(false);
    setStatusSaved(false);
    setSavingNotes(false);
    setNotesSaved(false);
    setActionError(null);
    setOpeningJd(false);
    setDownloadingJd(false);
    setJdError(null);
  }, [requisition?.id]);

  useEffect(() => {
    const reqId = requisition?.id;
    if (!reqId) {
      setRecommendations([]);
      setLoadingRecs(false);
      setRecsError(null);
      return;
    }

    let cancelled = false;
    setLoadingRecs(true);
    setRecsError(null);

    void getRecommendedCandidatesAction(reqId)
      .then((result) => {
        if (cancelled) return;
        if (!result.success) {
          setRecommendations([]);
          setRecsError(result.error);
          return;
        }
        setRecommendations(result.recommendations);
      })
      .catch(() => {
        if (cancelled) return;
        setRecommendations([]);
        setRecsError("Unable to load candidate recommendations.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingRecs(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requisition?.id]);

  useEffect(() => {
    if (!requisition) return;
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
  }, [requisition, onClose]);

  const handleStatusChange = async (nextStatus: RecruiterRequestStatus) => {
    if (!requisition || savingStatus) return;
    setActionError(null);
    setStatusSaved(false);
    setSavingStatus(true);
    const result = await onUpdateStatus(requisition.id, nextStatus);
    setSavingStatus(false);

    if (result.success) {
      setStatusSaved(true);
      window.setTimeout(() => setStatusSaved(false), 2000);
    } else {
      setActionError(result.error ?? "Failed to update requisition status.");
    }
  };

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requisition || savingNotes) return;
    setActionError(null);
    setNotesSaved(false);
    setSavingNotes(true);
    const result = await onSaveNotes(requisition.id, draftNotes.trim());
    setSavingNotes(false);

    if (result.success) {
      setNotesSaved(true);
      window.setTimeout(() => setNotesSaved(false), 2200);
    } else {
      setActionError(result.error ?? "Failed to save requisition notes.");
    }
  };

  const handleOpenJd = async () => {
    if (!requisition?.jdFileUrl || openingJd) return;
    setJdError(null);
    setOpeningJd(true);

    const previewWindow = window.open("", "_blank");
    if (previewWindow) {
      previewWindow.opener = null;
      try {
        previewWindow.document.title = "Opening JD...";
      } catch {
        // Ignore cross-context title restrictions.
      }
    }

    try {
      const result = await getSignedDocumentUrlAction(requisition.jdFileUrl);
      if (!result.success) {
        previewWindow?.close();
        setJdError(result.error);
        return;
      }

      if (previewWindow && !previewWindow.closed) {
        previewWindow.location.replace(result.url);
      } else {
        window.open(result.url, "_blank", "noopener,noreferrer");
      }
    } catch {
      previewWindow?.close();
      setJdError("Unable to open JD right now. Please try again.");
    } finally {
      setOpeningJd(false);
    }
  };

  const handleDownloadJd = async () => {
    if (!requisition?.jdFileUrl || downloadingJd) return;
    setJdError(null);
    setDownloadingJd(true);

    try {
      const result = await getSignedDocumentUrlAction(requisition.jdFileUrl);
      if (!result.success) {
        setJdError(result.error);
        return;
      }

      const downloadName =
        requisition.jdFileName?.trim() ||
        `${requisition.companyName.toLowerCase().replace(/\s+/g, "-") || "client"}-jd`;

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
      setJdError("Unable to download JD right now. Please try again.");
    } finally {
      setDownloadingJd(false);
    }
  };

  return (
    <AnimatePresence>
      {requisition && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Mandate brief for ${requisition.companyName}`}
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
                <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[15px] font-semibold flex items-center justify-center border border-indigo-100 dark:border-indigo-500/30 shrink-0">
                  {getInitials(requisition.companyName)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
                      {requisition.companyName}
                    </span>
                    <RecruiterStatusBadge status={requisition.status} />
                  </div>
                  <h2 className="font-heading text-xl font-semibold text-zinc-950 dark:text-white leading-snug mt-0.5">
                    {requisition.jobTitle}
                  </h2>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[12px] font-medium">
                      {formatOpeningsLabel(requisition.openingsCount)}
                    </span>
                    <span className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Submitted {formatAdminDate(requisition.submittedDate)}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-zinc-300 dark:text-zinc-700"
                    >
                      &middot;
                    </span>
                    <select
                      value={requisition.status}
                      disabled={savingStatus}
                      onChange={(e) =>
                        void handleStatusChange(
                          e.target.value as RecruiterRequestStatus
                        )
                      }
                      aria-label={`Update status for ${requisition.jobTitle}`}
                      className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-1 text-[12.5px] font-medium text-zinc-950 dark:text-zinc-100 disabled:opacity-60 focus:outline-none focus:border-indigo-500"
                    >
                      {RECRUITER_STATUSES.map((status) => (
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
                aria-label="Close requisition drawer"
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

              {/* 2. Contact & Company */}
              <section className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/70">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3.5">
                  Contact &amp; Company
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Contact Person
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {requisition.contactPerson}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Business Email
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100 truncate">
                      <a
                        href={`mailto:${requisition.businessEmail}`}
                        className="hover:text-[#4B4AEF] dark:hover:text-indigo-400 transition-colors"
                      >
                        {requisition.businessEmail}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Direct Phone
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      <a
                        href={`tel:${requisition.phone.replace(/\s+/g, "")}`}
                        className="hover:text-[#4B4AEF] dark:hover:text-indigo-400 transition-colors"
                      >
                        {requisition.phone}
                      </a>
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Company Website
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100 truncate">
                      {(() => {
                        if (!requisition.websiteUrl) {
                          return (
                            <span className="text-zinc-400 dark:text-zinc-500">
                              Not provided
                            </span>
                          );
                        }
                        const safeHref = getSafeHttpUrl(requisition.websiteUrl);
                        const displayLabel = requisition.websiteUrl.replace(
                          /^https?:\/\//,
                          ""
                        );
                        if (!safeHref) {
                          return (
                            <span className="truncate">
                              {requisition.websiteUrl}
                            </span>
                          );
                        }
                        return (
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[#4B4AEF] dark:text-indigo-400 hover:underline"
                          >
                            <span className="truncate">{displayLabel}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        );
                      })()}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* 3. Role & Compensation */}
              <section className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/70">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3.5">
                  Role &amp; Compensation
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Industry
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {requisition.industry}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Location
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {requisition.location}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Work Mode
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {requisition.workMode}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Experience Range
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {requisition.experienceRange}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Target Budget / CTC
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {requisition.budgetRange || "Undisclosed"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      Education Requirement
                    </dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-zinc-950 dark:text-zinc-100">
                      {requisition.educationQualification}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* 4. Skills & Criteria */}
              <section className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/70">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                  Mandatory Skills &amp; Criteria
                </h3>
                {requisition.mandatorySkills.length === 0 ? (
                  <p className="text-[13px] text-zinc-400 dark:text-zinc-500">
                    None specified
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {requisition.mandatorySkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800/90 text-zinc-700 dark:text-zinc-300 text-[12.5px] font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              {/* 5. Job Description & JD Attachment */}
              <section className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/70 space-y-4">
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5">
                    Job Description
                  </h3>
                  <p className="text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-300 whitespace-pre-line">
                    {requisition.jobDescription}
                  </p>
                </div>

                {!requisition.jdFileUrl ? (
                  <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/70 px-4 py-4 text-[13px] text-zinc-500 dark:text-zinc-400">
                    No JD file attached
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
                            {requisition.jdFileName ?? "Job Description"}
                          </p>
                          <p className="text-[12px] text-zinc-500 dark:text-zinc-400">
                            {requisition.jdFileName
                              ? getResumeFormatLabel(requisition.jdFileName)
                              : "JD"}
                            {" · Supabase Storage"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={openingJd}
                          onClick={() => void handleOpenJd()}
                          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#5B5BF0] hover:bg-[#4B4AEF] disabled:opacity-70 disabled:cursor-not-allowed text-white text-[12.5px] font-medium transition-colors cursor-pointer"
                        >
                          {openingJd ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Preparing link...</span>
                            </>
                          ) : (
                            <>
                              <span>Open JD</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={downloadingJd}
                          onClick={() => void handleDownloadJd()}
                          aria-label="Download JD"
                          title="Download JD"
                          className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-70 disabled:cursor-not-allowed text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
                        >
                          {downloadingJd ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Download className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {jdError && (
                      <div
                        role="alert"
                        className="flex items-center gap-1.5 text-[12.5px] text-red-600 dark:text-rose-400 px-0.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{jdError}</span>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* 6. Timeline & Authorization */}
              <section className="pb-6 border-b border-zinc-200/80 dark:border-zinc-800/70 space-y-3">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Timeline &amp; Authorization
                </h3>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[13px] text-zinc-500 dark:text-zinc-400">
                    Target Hiring Timeline
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[12.5px] font-medium">
                    {requisition.hiringTimeline}
                  </span>
                </div>
                {requisition.consentConfirmed && (
                  <p className="flex items-center gap-1.5 text-[12.5px] text-zinc-500 dark:text-zinc-400 pt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>
                      Authorized employer requisition confirmed on{" "}
                      {formatAdminDate(requisition.submittedDate)}
                    </span>
                  </p>
                )}
              </section>

              {/* 7. Recommended Candidates (Rule-Based Top <= 5) */}
              <RecommendedCandidatesSection
                recommendations={recommendations}
                loading={loadingRecs}
                error={recsError}
                onNavigate={onClose}
              />

              {/* 8. Admin Notes */}
              <form onSubmit={handleSaveNotes} className="space-y-3">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="drawer-requisition-notes"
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
                  id="drawer-requisition-notes"
                  rows={4}
                  maxLength={5000}
                  value={draftNotes}
                  onChange={(e) => {
                    setDraftNotes(e.target.value);
                    if (notesSaved) setNotesSaved(false);
                  }}
                  placeholder="Track client follow-ups, shortlisted candidate batches, or interview dates..."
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
