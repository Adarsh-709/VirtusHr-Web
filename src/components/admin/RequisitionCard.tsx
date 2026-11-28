import { RecruiterStatusBadge } from "@/components/admin/StatusBadge";
import {
  formatOpeningsLabel,
  getInitials,
} from "@/components/admin/adminStyles";
import type { RecruiterRequest } from "@/types/admin";

interface RequisitionCardProps {
  requisition: RecruiterRequest;
  onSelect: (requisition: RecruiterRequest) => void;
}

export default function RequisitionCard({
  requisition,
  onSelect,
}: RequisitionCardProps) {
  const visibleSkills = requisition.mandatorySkills.slice(0, 3);
  const extraCount = requisition.mandatorySkills.length - visibleSkills.length;

  return (
    <article
      onClick={() => onSelect(requisition)}
      className="bg-white rounded-2xl border border-[#ECEEF4] hover:border-[#D5D9F8] hover:shadow-[0_10px_30px_-15px_rgba(75,74,239,0.12)] transition-all duration-200 p-[22px] flex flex-col justify-between text-left min-w-0 cursor-pointer group"
    >
      <div className="min-w-0">
        {/* Card Top: Company Initials Badge + Company Name + Status Pill */}
        <div className="flex items-center justify-between gap-[12px]">
          <div className="flex items-center gap-[10px] min-w-0">
            <div className="w-[36px] h-[36px] rounded-lg bg-[#F5F6FA] text-[#4B4AEF] text-[13px] font-semibold flex items-center justify-center shrink-0">
              {getInitials(requisition.companyName)}
            </div>
            <span className="text-[13px] font-medium text-[#7C8299] truncate">
              {requisition.companyName}
            </span>
          </div>
          <RecruiterStatusBadge status={requisition.status} />
        </div>

        {/* Title & Primary Meta */}
        <h3 className="font-heading text-[15.5px] font-semibold text-[#161822] mt-[10px] leading-snug group-hover:text-[#4B4AEF] transition-colors">
          {requisition.jobTitle}
        </h3>

        <p className="mt-[4px] text-[12px] text-[#8E95AA] truncate">
          {requisition.industry} &middot; {requisition.location} &middot;{" "}
          {requisition.workMode} &middot; {requisition.experienceRange}
        </p>

        {/* Mid Section: Top 3 Mandatory Skills */}
        <div className="mt-[12px] flex items-center gap-[6px] overflow-hidden">
          {visibleSkills.map((skill) => (
            <span
              key={skill}
              className="bg-[#F5F6FA] text-[#52586D] text-[11px] px-[8px] py-[2.5px] rounded whitespace-nowrap shrink-0"
            >
              {skill}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="text-[11px] font-medium text-[#8E95AA] pl-[2px] whitespace-nowrap shrink-0">
              +{extraCount}
            </span>
          )}
        </div>

        {/* Understated Timeline & Openings Tags */}
        <div className="mt-[10px] flex flex-wrap items-center gap-[6px]">
          <span className="inline-flex items-center px-[8px] py-[2px] rounded-md bg-[#FAFBFD] border border-[#ECEEF4] text-[#7C8299] text-[11px] font-medium">
            Timeline: {requisition.hiringTimeline}
          </span>
          <span className="inline-flex items-center px-[8px] py-[2px] rounded-md bg-[#F3F4FF] text-[#4B4AEF] text-[11px] font-medium">
            {formatOpeningsLabel(requisition.openingsCount)}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-[16px] pt-[12px] border-t border-[#F1F3F9] flex items-center justify-between gap-[12px]">
        <span className="text-[12.5px] text-[#7C8299] truncate">
          {requisition.contactPerson}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(requisition);
          }}
          className="text-[13px] font-medium text-[#4B4AEF] group-hover:underline whitespace-nowrap shrink-0"
        >
          Inspect Mandate &rarr;
        </button>
      </div>
    </article>
  );
}
