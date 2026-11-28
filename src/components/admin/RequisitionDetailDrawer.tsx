"use client";

import { useEffect, useState } from "react";
import {
  Briefcase,
  Building2,
  Check,
  Download,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  User,
  X,
} from "lucide-react";
import SlideOverOverlay from "@/components/admin/SlideOverOverlay";
import { RecruiterStatusBadge } from "@/components/admin/StatusBadge";
import {
  RECRUITER_STATUSES,
  formatAdminDate,
} from "@/components/admin/adminStyles";
import type { RecruiterRequest, RecruiterRequestStatus } from "@/types/admin";

interface RequisitionDetailDrawerProps {
  requisition: RecruiterRequest | null;
  onClose: () => void;
  onUpdateStatus: (id: string, status: RecruiterRequestStatus) => void;
}

export default function RequisitionDetailDrawer({
  requisition,
  onClose,
  onUpdateStatus,
}: RequisitionDetailDrawerProps) {
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  useEffect(() => {
    setDownloadedId(null);
  }, [requisition?.id]);

  return (
    <SlideOverOverlay
      open={Boolean(requisition)}
      onClose={onClose}
      maxWidthClass="max-w-[560px]"
      ariaLabel={
        requisition
          ? `Requisition details for ${requisition.companyName}`
          : "Requisition details"
      }
    >
      {requisition && (
        <>
          {/* Drawer Header */}
          <div className="px-[24px] py-[18px] border-b border-[#ECEEF4] flex items-start justify-between gap-[16px] bg-white shrink-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-[8px] mb-[6px]">
                <RecruiterStatusBadge status={requisition.status} />
                <span className="text-[12px] text-[#9AA0B5]">
                  Submitted {formatAdminDate(requisition.submittedDate)}
                </span>
              </div>
              <h2 className="font-heading text-[18px] font-bold text-[#161822] leading-snug">
                {requisition.requiredRole}
              </h2>
              <p className="inline-flex items-center gap-[6px] text-[13px] font-medium text-[#7C8299] mt-[4px]">
                <Building2 className="w-[14px] h-[14px] text-[#4B4AEF]" />
                {requisition.companyName}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close requisition details"
              className="p-[6px] rounded-lg text-[#8E95AA] hover:text-[#161822] hover:bg-[#F7F8FC] transition-colors shrink-0"
            >
              <X className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto subtle-scroll p-[24px] space-y-[22px] bg-white">
            {/* Status Control */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[12px] pb-[18px] border-b border-[#ECEEF4]">
              <div>
                <p className="text-[13px] font-semibold text-[#161822]">
                  Requisition Status
                </p>
                <p className="text-[12px] text-[#8E95AA]">
                  Track intake, sourcing, and closure progress
                </p>
              </div>
              <select
                value={requisition.status}
                onChange={(e) =>
                  onUpdateStatus(
                    requisition.id,
                    e.target.value as RecruiterRequestStatus
                  )
                }
                aria-label="Update requisition status"
                className="rounded-lg border border-[#E5E8F0] bg-[#F8F9FC] px-[12px] py-[8px] text-[13px] font-medium text-[#161822] focus:outline-none focus:border-[#4B4AEF]"
              >
                {RECRUITER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* Client Contact Info */}
            <div className="pb-[18px] border-b border-[#ECEEF4] space-y-[10px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5]">
                Hiring Contact
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[10px] text-[13px]">
                <div className="flex items-center gap-[8px] text-[#161822] font-medium">
                  <User className="w-[14px] h-[14px] text-[#8E95AA] shrink-0" />
                  <span>{requisition.contactPerson}</span>
                </div>
                <a
                  href={`tel:${requisition.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-[8px] text-[#52586D] hover:text-[#4B4AEF]"
                >
                  <Phone className="w-[14px] h-[14px] text-[#8E95AA] shrink-0" />
                  <span>{requisition.phone}</span>
                </a>
                <a
                  href={`mailto:${requisition.email}`}
                  className="flex items-center gap-[8px] text-[#52586D] hover:text-[#4B4AEF] sm:col-span-2 min-w-0"
                >
                  <Mail className="w-[14px] h-[14px] text-[#8E95AA] shrink-0" />
                  <span className="truncate">{requisition.email}</span>
                </a>
              </div>
            </div>

            {/* Role Requirements */}
            <div className="pb-[18px] border-b border-[#ECEEF4] space-y-[12px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5]">
                Role Specifications
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                <div className="rounded-xl bg-[#FAFBFD] border border-[#ECEEF4] p-[12px]">
                  <p className="text-[11.5px] text-[#8E95AA] flex items-center gap-[6px]">
                    <Briefcase className="w-[13px] h-[13px] text-[#4B4AEF]" />
                    Experience Range
                  </p>
                  <p className="text-[13px] font-semibold text-[#161822] mt-[4px]">
                    {requisition.experienceRange}
                  </p>
                </div>

                <div className="rounded-xl bg-[#FAFBFD] border border-[#ECEEF4] p-[12px]">
                  <p className="text-[11.5px] text-[#8E95AA] flex items-center gap-[6px]">
                    <MapPin className="w-[13px] h-[13px] text-[#4B4AEF]" />
                    Location &amp; Mode
                  </p>
                  <p className="text-[13px] font-semibold text-[#161822] mt-[4px]">
                    {requisition.location} &middot; {requisition.workMode}
                  </p>
                </div>

                <div className="rounded-xl bg-[#FAFBFD] border border-[#ECEEF4] p-[12px] sm:col-span-2">
                  <p className="text-[11.5px] text-[#8E95AA] flex items-center gap-[6px]">
                    <GraduationCap className="w-[13px] h-[13px] text-[#4B4AEF]" />
                    Education Preference
                  </p>
                  <p className="text-[13px] font-semibold text-[#161822] mt-[4px]">
                    {requisition.educationPreference}
                  </p>
                </div>
              </div>
            </div>

            {/* Key Skills */}
            <div className="pb-[18px] border-b border-[#ECEEF4] space-y-[10px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5]">
                Key Skills Needed
              </p>
              <div className="flex flex-wrap gap-[8px]">
                {requisition.skillsNeeded.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center px-[12px] py-[5px] rounded-full text-[12px] font-medium bg-[#EEF0FF] text-[#4B4AEF]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Job Description */}
            <div className="pb-[18px] border-b border-[#ECEEF4] space-y-[8px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5]">
                Job Description
              </p>
              <p className="text-[13px] leading-[1.65] text-[#52586D] whitespace-pre-line">
                {requisition.jobDescription}
              </p>
            </div>

            {/* JD Attachment */}
            <div className="rounded-xl border border-[#ECEEF4] bg-[#FAFBFD] p-[14px] flex flex-wrap items-center justify-between gap-[12px]">
              <div className="flex items-center gap-[10px] min-w-0">
                <div className="w-[36px] h-[36px] rounded-lg bg-[#F3F4FF] text-[#4B4AEF] flex items-center justify-center shrink-0">
                  <FileText className="w-[16px] h-[16px]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#161822] truncate">
                    {requisition.jdFileName}
                  </p>
                  <p className="text-[11.5px] text-[#8E95AA]">
                    Client Brief Attachment
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDownloadedId(requisition.id)}
                className="inline-flex items-center gap-[6px] px-[14px] py-[8px] rounded-lg bg-[#4B4AEF] hover:bg-[#3B3AD9] text-white text-[12.5px] font-medium transition-colors shrink-0"
              >
                {downloadedId === requisition.id ? (
                  <>
                    <Check className="w-[14px] h-[14px]" />
                    JD Ready
                  </>
                ) : (
                  <>
                    <Download className="w-[14px] h-[14px]" />
                    Download JD
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </SlideOverOverlay>
  );
}
