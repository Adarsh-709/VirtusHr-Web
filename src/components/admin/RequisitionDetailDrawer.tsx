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
import { RecruiterStatusBadge } from "@/components/admin/StatusBadge";
import {
  RECRUITER_STATUSES,
  formatAdminDate,
  formatOpeningsLabel,
  getInitials,
  getResumeFormatLabel,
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
          <div className="px-[24px] py-[18px] border-b border-[#ECEEF4] flex items-start justify-between gap-[14px] bg-white shrink-0">
            <div className="flex items-start gap-[14px] min-w-0">
              <div className="w-[46px] h-[46px] rounded-xl bg-[#F2F3FF] text-[#4B4AEF] text-[14px] font-semibold flex items-center justify-center border border-[#E4E7FF] shrink-0">
                {getInitials(requisition.companyName)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-[8px]">
                  <span className="text-[12.5px] font-medium text-[#7C8299]">
                    {requisition.companyName}
                  </span>
                  <RecruiterStatusBadge status={requisition.status} />
                </div>
                <h2 className="font-heading text-[17px] font-bold text-[#161822] leading-snug mt-[2px]">
                  {requisition.jobTitle}
                </h2>
                <div className="mt-[8px] flex flex-wrap items-center gap-[8px]">
                  <span className="inline-flex items-center px-[8px] py-[2px] rounded-md bg-[#F3F4FF] text-[#4B4AEF] text-[11.5px] font-medium">
                    {formatOpeningsLabel(requisition.openingsCount)}
                  </span>
                  <span className="text-[11.5px] text-[#9AA0B5]">
                    Submitted {formatAdminDate(requisition.submittedDate)}
                  </span>
                  <span aria-hidden="true" className="text-[#DCE0EB]">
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
                    className="rounded-lg border border-[#E5E8F0] bg-[#FAFBFD] px-[10px] py-[4px] text-[12px] font-medium text-[#161822] disabled:opacity-60 focus:outline-none focus:border-[#4B4AEF]"
                  >
                    {RECRUITER_STATUSES.map((status) => (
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
              aria-label="Close requisition drawer"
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

            {/* 2. Contact & Company */}
            <section className="pb-[20px] border-b border-[#ECEEF4]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5] mb-[12px]">
                Contact &amp; Company
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[14px]">
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Contact Person
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {requisition.contactPerson}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Business Email
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822] truncate">
                    <a
                      href={`mailto:${requisition.businessEmail}`}
                      className="hover:text-[#4B4AEF] transition-colors"
                    >
                      {requisition.businessEmail}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">Direct Phone</dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    <a
                      href={`tel:${requisition.phone.replace(/\s+/g, "")}`}
                      className="hover:text-[#4B4AEF] transition-colors"
                    >
                      {requisition.phone}
                    </a>
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Company Website
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822] truncate">
                    {requisition.websiteUrl ? (
                      <a
                        href={requisition.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-[5px] text-[#4B4AEF] hover:underline"
                      >
                        <span className="truncate">
                          {requisition.websiteUrl.replace(/^https?:\/\//, "")}
                        </span>
                        <ExternalLink className="w-[12px] h-[12px] shrink-0" />
                      </a>
                    ) : (
                      <span className="text-[#9AA0B5]">Not provided</span>
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            {/* 3. Role & Compensation */}
            <section className="pb-[20px] border-b border-[#ECEEF4]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5] mb-[12px]">
                Role &amp; Compensation
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[14px]">
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">Location</dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {requisition.location}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">Work Mode</dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {requisition.workMode}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Experience Range
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {requisition.experienceRange}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Target Budget / CTC
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {requisition.budgetRange || "Undisclosed"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[11.5px] text-[#8E95AA]">
                    Education Requirement
                  </dt>
                  <dd className="mt-[2px] text-[13px] font-medium text-[#161822]">
                    {requisition.educationQualification}
                  </dd>
                </div>
              </dl>
            </section>

            {/* 4. Skills & Criteria */}
            <section className="pb-[20px] border-b border-[#ECEEF4]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5] mb-[10px]">
                Mandatory Skills &amp; Criteria
              </h3>
              {requisition.mandatorySkills.length === 0 ? (
                <p className="text-[12.5px] text-[#9AA0B5]">None specified</p>
              ) : (
                <div className="flex flex-wrap gap-[6px]">
                  {requisition.mandatorySkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center px-[10px] py-[4px] rounded-md bg-[#F5F6FA] text-[#52586D] text-[12px] font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* 5. Job Description & JD Attachment */}
            <section className="pb-[20px] border-b border-[#ECEEF4] space-y-[14px]">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5] mb-[8px]">
                  Job Description
                </h3>
                <p className="text-[13px] leading-[1.65] text-[#52586D] whitespace-pre-line">
                  {requisition.jobDescription}
                </p>
              </div>

              {requisition.jdFileUrl ? (
                <div className="rounded-xl border border-[#ECEEF4] bg-[#FAFBFD] p-[14px] flex flex-wrap items-center justify-between gap-[12px]">
                  <div className="flex items-center gap-[10px] min-w-0">
                    <div className="w-[36px] h-[36px] rounded-lg bg-[#F3F4FF] text-[#4B4AEF] flex items-center justify-center shrink-0">
                      <FileText className="w-[16px] h-[16px]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#161822] truncate">
                        {requisition.jdFileName ?? "Job Description"}
                      </p>
                      <p className="text-[11.5px] text-[#8E95AA]">
                        {requisition.jdFileName
                          ? getResumeFormatLabel(requisition.jdFileName)
                          : "JD"}{" "}
                        &middot; Supabase Storage
                      </p>
                    </div>
                  </div>

                  <a
                    href={requisition.jdFileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-[6px] px-[12px] py-[7px] rounded-lg bg-[#6366F1]/90 hover:bg-[#4B4AEF] text-white text-[12px] font-medium transition-colors shrink-0"
                  >
                    <span>Open JD</span>
                    <ExternalLink className="w-[13px] h-[13px]" />
                  </a>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#DCE0EB] bg-[#FAFBFD] px-[14px] py-[14px] text-[12.5px] text-[#8E95AA]">
                  No JD file attached
                </div>
              )}
            </section>

            {/* 6. Timeline & Authorization */}
            <section className="pb-[20px] border-b border-[#ECEEF4] space-y-[10px]">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5]">
                Timeline &amp; Authorization
              </h3>
              <div className="flex flex-wrap items-center justify-between gap-[10px]">
                <span className="text-[12.5px] text-[#7C8299]">
                  Target Hiring Timeline
                </span>
                <span className="inline-flex items-center px-[10px] py-[3px] rounded-full bg-[#F3F4FF] text-[#4B4AEF] text-[12px] font-medium">
                  {requisition.hiringTimeline}
                </span>
              </div>
              {requisition.consentConfirmed && (
                <p className="flex items-center gap-[6px] text-[12px] text-[#7C8299] pt-[2px]">
                  <CheckCircle2 className="w-[14px] h-[14px] text-[#2EA66B] shrink-0" />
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
                id="drawer-requisition-notes"
                rows={4}
                value={draftNotes}
                onChange={(e) => {
                  setDraftNotes(e.target.value);
                  if (notesSaved) setNotesSaved(false);
                }}
                placeholder="Track client follow-ups, shortlisted candidate batches, or interview dates..."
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
