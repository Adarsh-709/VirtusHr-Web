"use client";

import { useEffect, useState } from "react";
import {
  Briefcase,
  Check,
  Download,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Save,
  X,
} from "lucide-react";
import SlideOverOverlay from "@/components/admin/SlideOverOverlay";
import { CandidateStatusBadge } from "@/components/admin/StatusBadge";
import {
  CANDIDATE_STATUSES,
  formatAdminDate,
  getInitials,
} from "@/components/admin/adminStyles";
import type { Candidate, CandidateStatus } from "@/types/admin";

interface CandidateDetailDrawerProps {
  candidate: Candidate | null;
  onClose: () => void;
  onUpdateStatus: (id: string, status: CandidateStatus) => void;
  onSaveNotes: (id: string, notes: string) => void;
}

export default function CandidateDetailDrawer({
  candidate,
  onClose,
  onUpdateStatus,
  onSaveNotes,
}: CandidateDetailDrawerProps) {
  const [draftNotes, setDraftNotes] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  useEffect(() => {
    setDraftNotes(candidate?.adminNotes ?? "");
    setSavedNotice(false);
    setDownloadedId(null);
  }, [candidate?.id, candidate?.adminNotes]);

  const handleSaveNotes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidate) return;
    onSaveNotes(candidate.id, draftNotes.trim());
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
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
          {/* Drawer Header */}
          <div className="px-[24px] py-[18px] border-b border-[#ECEEF4] flex items-start justify-between gap-[16px] bg-white shrink-0">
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
                  {candidate.targetRole}
                </p>
                <p className="text-[11.5px] text-[#9AA0B5] mt-[3px]">
                  Applied {formatAdminDate(candidate.appliedDate)}
                </p>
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
            {/* Pipeline Status Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[12px] pb-[18px] border-b border-[#ECEEF4]">
              <div>
                <p className="text-[13px] font-semibold text-[#161822]">
                  Hiring Stage
                </p>
                <p className="text-[12px] text-[#8E95AA]">
                  Changes update across the portal immediately
                </p>
              </div>
              <select
                value={candidate.status}
                onChange={(e) =>
                  onUpdateStatus(
                    candidate.id,
                    e.target.value as CandidateStatus
                  )
                }
                aria-label={`Change pipeline status for ${candidate.fullName}`}
                className="rounded-lg border border-[#E5E8F0] bg-[#F8F9FC] px-[12px] py-[8px] text-[13px] font-medium text-[#161822] focus:outline-none focus:border-[#4B4AEF]"
              >
                {CANDIDATE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* Candidate Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[14px] pb-[18px] border-b border-[#ECEEF4] text-[12.5px]">
              <a
                href={`mailto:${candidate.email}`}
                className="flex items-center gap-[8px] text-[#52586D] hover:text-[#4B4AEF] min-w-0"
              >
                <Mail className="w-[14px] h-[14px] text-[#8E95AA] shrink-0" />
                <span className="truncate">{candidate.email}</span>
              </a>
              <a
                href={`tel:${candidate.phone.replace(/\s+/g, "")}`}
                className="flex items-center gap-[8px] text-[#52586D] hover:text-[#4B4AEF]"
              >
                <Phone className="w-[14px] h-[14px] text-[#8E95AA] shrink-0" />
                <span>{candidate.phone}</span>
              </a>
              <div className="flex items-center gap-[8px] text-[#52586D]">
                <MapPin className="w-[14px] h-[14px] text-[#8E95AA] shrink-0" />
                <span>
                  {candidate.currentLocation} &middot;{" "}
                  {candidate.experienceYears} yrs exp
                </span>
              </div>
              <div className="flex items-center gap-[8px] text-[#52586D]">
                <Briefcase className="w-[14px] h-[14px] text-[#8E95AA] shrink-0" />
                <span>{candidate.industry}</span>
              </div>
              <div className="flex items-start gap-[8px] text-[#52586D] sm:col-span-2">
                <GraduationCap className="w-[14px] h-[14px] text-[#8E95AA] mt-[2px] shrink-0" />
                <span>{candidate.education}</span>
              </div>
            </div>

            {/* Editable Admin Notes */}
            <form
              onSubmit={handleSaveNotes}
              className="pb-[18px] border-b border-[#ECEEF4] space-y-[10px]"
            >
              <div className="flex items-center justify-between">
                <label
                  htmlFor="drawer-candidate-notes"
                  className="text-[13px] font-semibold text-[#161822]"
                >
                  Admin Notes
                </label>
                {savedNotice && (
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
                  if (savedNotice) setSavedNotice(false);
                }}
                placeholder="Add screening notes, notice period, or client interview feedback..."
                className="w-full rounded-xl border border-[#E5E8F0] bg-[#FAFBFD] p-[12px] text-[13px] leading-relaxed text-[#161822] placeholder:text-[#9AA0B5] focus:outline-none focus:bg-white focus:border-[#4B4AEF] resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-[6px] px-[14px] py-[7px] rounded-lg bg-[#F3F4FF] hover:bg-[#4B4AEF] text-[#4B4AEF] hover:text-white text-[12.5px] font-semibold transition-colors"
                >
                  <Save className="w-[13px] h-[13px]" />
                  Save Notes
                </button>
              </div>
            </form>

            {/* Resume PDF Preview Frame */}
            <div className="space-y-[10px]">
              <div className="flex items-center justify-between gap-[10px]">
                <div className="flex items-center gap-[8px] min-w-0">
                  <FileText className="w-[15px] h-[15px] text-[#4B4AEF] shrink-0" />
                  <span className="text-[13px] font-semibold text-[#161822] truncate">
                    {candidate.resumeFileName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDownloadedId(candidate.id)}
                  className="inline-flex items-center gap-[6px] px-[12px] py-[6px] rounded-lg border border-[#E5E8F0] hover:bg-[#F7F8FC] text-[12px] font-medium text-[#161822] transition-colors shrink-0"
                >
                  {downloadedId === candidate.id ? (
                    <>
                      <Check className="w-[13px] h-[13px] text-[#1F7A4D]" />
                      Prepared
                    </>
                  ) : (
                    <>
                      <Download className="w-[13px] h-[13px]" />
                      Download CV
                    </>
                  )}
                </button>
              </div>

              <div className="rounded-xl border border-[#ECEEF4] bg-[#F7F8FC] p-[18px]">
                <div className="bg-white rounded-lg border border-[#ECEEF4] p-[20px] space-y-[14px]">
                  <div className="pb-[12px] border-b border-[#F1F3F9] flex flex-wrap items-start justify-between gap-[8px]">
                    <div>
                      <p className="font-heading text-[14.5px] font-bold text-[#161822]">
                        {candidate.fullName}
                      </p>
                      <p className="text-[12px] font-medium text-[#4B4AEF]">
                        {candidate.targetRole}
                      </p>
                    </div>
                    <p className="text-[11.5px] text-[#8E95AA]">
                      {candidate.currentLocation}, India
                    </p>
                  </div>

                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5] mb-[4px]">
                      Profile Summary
                    </p>
                    <p className="text-[12.5px] text-[#52586D] leading-relaxed">
                      {candidate.summary ??
                        `${candidate.targetRole} with ${candidate.experienceYears} years of experience across ${candidate.industry}.`}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#9AA0B5] mb-[4px]">
                      Qualification
                    </p>
                    <p className="text-[12.5px] font-medium text-[#161822]">
                      {candidate.education}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </SlideOverOverlay>
  );
}
