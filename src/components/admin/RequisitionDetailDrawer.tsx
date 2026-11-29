"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ExternalLink,
  Save,
  X,
} from "lucide-react";
import SignedDocumentRow from "@/components/admin/SignedDocumentRow";
import SlideOverOverlay from "@/components/admin/SlideOverOverlay";
import { RecruiterStatusBadge } from "@/components/admin/StatusBadge";
import {
  RECRUITER_STATUSES,
  formatAdminDate,
  formatOpeningsLabel,
  getInitials,
} from "@/components/admin/adminStyles";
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

  useEffect(() => {
    setDraftNotes(requisition?.adminNotes ?? "");
    setSavingStatus(false);
    setStatusSaved(false);
    setSavingNotes(false);
    setNotesSaved(false);
    setActionError(null);
  }, [requisition?.id, requisition?.adminNotes]);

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

  return (
    <SlideOverOverlay
      open={Boolean(requisition)}
      onClose={onClose}
      maxWidthClass="max-w-[580px]"
      ariaLabel={
        requisition
          ? `Mandate brief for ${requisition.companyName}`
          : "Requisition details"
      }
    >
      {requisition && (
        <>
          {/* 1. Header */}
          <div className="px-[24px] py-[18px] border-b border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-[14px] bg-white dark:bg-[#111113] shrink-0">
            <div className="flex items-start gap-[14px] min-w-0">
              <div className="w-[46px] h-[46px] rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[14px] font-semibold flex items-center justify-center border border-indigo-100 dark:border-indigo-500/30 shrink-0">
                {getInitials(requisition.companyName)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-[8px]">
                  <span className="text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400">
                    {requisition.companyName}
                  </span>
                  <RecruiterStatusBadge status={requisition.status} />
                </div>
                <h2 className="font-heading text-[17px] font-bold text-zinc-950 dark:text-white leading-snug mt-[2px]">
                  {requisition.jobTitle}
                </h2>
                <div className="mt-[8px] flex flex-wrap items-center gap-[8px]">
                  <span className="inline-flex items-center px-[8px] py-[2px] rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[11.5px] font-medium">
                    {formatOpeningsLabel(requisition.openingsCount)}
                  </span>
                  <span className="text-[11.5px] text-zinc-400 dark:text-zinc-500">
                    Submitted {formatAdminDate(requisition.submittedDate)}
                  </span>
                  <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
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
                    className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-[10px] py-[4px] text-[12px] font-medium text-zinc-950 dark:text-zinc-100 disabled:opacity-60 focus:outline-none focus:border-indigo-500"
                  >
                    {RECRUITER_STATUSES.map((status) => (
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
              aria-label="Close requisition drawer"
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

            {/* 2. Contact & Company */}
            <section className="pb-[20px] border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500 mb-[12px]">
                Contact &amp; Company
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[14px]">
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Contact Person
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {requisition.contactPerson}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Business Email
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100 truncate">
                    <a
                      href={`mailto:${requisition.businessEmail}`}
                      className="hover:text-[#4B4AEF] dark:hover:text-indigo-400 transition-colors"
                    >
                      {requisition.businessEmail}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Direct Phone
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    <a
                      href={`tel:${requisition.phone.replace(/\s+/g, "")}`}
                      className="hover:text-[#4B4AEF] dark:hover:text-indigo-400 transition-colors"
                    >
                      {requisition.phone}
                    </a>
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Company Website
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100 truncate">
                    {requisition.websiteUrl ? (
                      <a
                        href={requisition.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-[5px] text-[#4B4AEF] dark:text-indigo-400 hover:underline"
                      >
                        <span className="truncate">
                          {requisition.websiteUrl.replace(/^https?:\/\//, "")}
                        </span>
                        <ExternalLink className="w-[12px] h-[12px] shrink-0" />
                      </a>
                    ) : (
                      <span className="text-zinc-400 dark:text-zinc-500">
                        Not provided
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            {/* 3. Role & Compensation */}
            <section className="pb-[20px] border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500 mb-[12px]">
                Role &amp; Compensation
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[14px]">
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Location
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {requisition.location}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Work Mode
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {requisition.workMode}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Experience Range
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {requisition.experienceRange}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Target Budget / CTC
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {requisition.budgetRange || "Undisclosed"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                    Education Requirement
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-zinc-950 dark:text-zinc-100">
                    {requisition.educationQualification}
                  </dd>
                </div>
              </dl>
            </section>

            {/* 4. Skills & Criteria */}
            <section className="pb-[20px] border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500 mb-[10px]">
                Mandatory Skills &amp; Criteria
              </h3>
              {requisition.mandatorySkills.length === 0 ? (
                <p className="text-[12.5px] text-zinc-400 dark:text-zinc-500">
                  None specified
                </p>
              ) : (
                <div className="flex flex-wrap gap-[6px]">
                  {requisition.mandatorySkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center px-[10px] py-[4px] rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[12px] font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* 5. Job Description & JD Attachment */}
            <section className="pb-[20px] border-b border-zinc-200 dark:border-zinc-800 space-y-[14px]">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500 mb-[8px]">
                  Job Description
                </h3>
                <p className="text-[13px] leading-[1.65] text-zinc-600 dark:text-zinc-300 whitespace-pre-line">
                  {requisition.jobDescription}
                </p>
              </div>

              <SignedDocumentRow
                filePath={requisition.jdFileUrl}
                fileName={requisition.jdFileName}
                fallbackTitle="Job Description"
                fallbackFormatLabel="JD"
                buttonLabel="Open JD"
                emptyLabel="No JD file attached"
              />
            </section>

            {/* 6. Timeline & Authorization */}
            <section className="pb-[20px] border-b border-zinc-200 dark:border-zinc-800 space-y-[10px]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
                Timeline &amp; Authorization
              </h3>
              <div className="flex flex-wrap items-center justify-between gap-[10px]">
                <span className="text-[12.5px] text-zinc-500 dark:text-zinc-400">
                  Target Hiring Timeline
                </span>
                <span className="inline-flex items-center px-[10px] py-[3px] rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[12px] font-medium">
                  {requisition.hiringTimeline}
                </span>
              </div>
              {requisition.consentConfirmed && (
                <p className="flex items-center gap-[6px] text-[12px] text-zinc-500 dark:text-zinc-400 pt-[2px]">
                  <CheckCircle2 className="w-[14px] h-[14px] text-emerald-500 shrink-0" />
                  <span>
                    Authorized employer requisition confirmed on{" "}
                    {formatAdminDate(requisition.submittedDate)}
                  </span>
                </p>
              )}
            </section>

            {/* 7. Admin Notes */}
            <form onSubmit={handleSaveNotes} className="space-y-[10px]">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="drawer-requisition-notes"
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
                id="drawer-requisition-notes"
                rows={4}
                value={draftNotes}
                onChange={(e) => {
                  setDraftNotes(e.target.value);
                  if (notesSaved) setNotesSaved(false);
                }}
                placeholder="Track client follow-ups, shortlisted candidate batches, or interview dates..."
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
