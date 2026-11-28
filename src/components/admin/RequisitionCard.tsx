import { Building2 } from "lucide-react";
import { RecruiterStatusBadge } from "@/components/admin/StatusBadge";
import type { RecruiterRequest } from "@/types/admin";

interface RequisitionCardProps {
  requisition: RecruiterRequest;
  onSelect: (requisition: RecruiterRequest) => void;
}

export default function RequisitionCard({
  requisition,
  onSelect,
}: RequisitionCardProps) {
  const visibleSkills = requisition.skillsNeeded.slice(0, 3);
  const extraCount = requisition.skillsNeeded.length - visibleSkills.length;

  return (
    <article
      onClick={() => onSelect(requisition)}
      className="bg-white rounded-2xl border border-[#ECEEF4] hover:border-[#D5D9F8] hover:shadow-[0_10px_30px_-15px_rgba(75,74,239,0.12)] transition-all duration-200 p-[22px] flex flex-col justify-between text-left min-w-0 cursor-pointer group"
    >
      <div className="min-w-0">
        {/* Top Row: Company Icon + Name + Subtle Status Pill */}
        <div className="flex items-center justify-between gap-[12px]">
          <div className="flex items-center gap-[10px] min-w-0">
            <div className="w-[38px] h-[38px] rounded-xl bg-[#F5F6FA] text-[#4B4AEF] flex items-center justify-center shrink-0">
              <Building2 className="w-[17px] h-[17px]" />
            </div>
            <span className="text-[13px] font-medium text-[#7C8299] truncate">
              {requisition.companyName}
            </span>
          </div>
          <RecruiterStatusBadge status={requisition.status} />
        </div>

        {/* Role Heading */}
        <h3 className="font-heading text-[16px] font-semibold text-[#161822] mt-[14px] leading-snug group-hover:text-[#4B4AEF] transition-colors">
          {requisition.requiredRole}
        </h3>

        {/* Single-Line Details */}
        <p className="mt-[8px] text-[12.5px] text-[#8E95AA] truncate">
          {requisition.industry} &middot; {requisition.location} &middot;{" "}
          {requisition.workMode} &middot; {requisition.experienceRange}
        </p>

        {/* Horizontal Skill Tags (Max 3, Single Row) */}
        <div className="mt-[14px] flex items-center gap-[6px] overflow-hidden">
          {visibleSkills.map((skill) => (
            <span
              key={skill}
              className="bg-[#F5F6FA] text-[#52586D] text-[11.5px] px-[10px] py-[4px] rounded-md whitespace-nowrap shrink-0"
            >
              {skill}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="text-[11.5px] font-medium text-[#8E95AA] pl-[2px] whitespace-nowrap shrink-0">
              +{extraCount}
            </span>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-[18px] pt-[14px] border-t border-[#F1F3F9] flex items-center justify-between gap-[12px]">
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
          Inspect Brief &rarr;
        </button>
      </div>
    </article>
  );
}
