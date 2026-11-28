import { Fragment } from "react";
import { MOCK_METRICS } from "@/data/mockAdminData";

interface AdminPageHeaderProps {
  title: string;
  sectionLabel: string;
}

export default function AdminPageHeader({
  title,
  sectionLabel,
}: AdminPageHeaderProps) {
  return (
    <header>
      <div className="pb-[18px] border-b border-[#ECEEF4]">
        <h1 className="font-heading text-[24px] font-bold tracking-[-0.02em] text-[#161822] leading-[1.2]">
          {title}
        </h1>
        <nav
          aria-label="Breadcrumb"
          className="mt-[6px] flex items-center gap-[6px] text-[12.5px] text-[#8E95AA]"
        >
          <span>Portal</span>
          <span aria-hidden="true" className="text-[#C1C6D6]">
            &rsaquo;
          </span>
          <span className="text-[#4B4AEF] font-medium">{sectionLabel}</span>
        </nav>
      </div>

      {/* Inline Horizontal Stat Strip */}
      <div
        aria-label="Key recruitment figures"
        className="flex flex-wrap items-center gap-x-[22px] sm:gap-x-0 gap-y-[10px] py-[18px] border-b border-[#ECEEF4]"
      >
        {MOCK_METRICS.map((metric, index) => (
          <Fragment key={metric.label}>
            {index > 0 && (
              <span
                aria-hidden="true"
                className="h-[18px] w-[1px] bg-[#E5E8F0] mx-[20px] hidden sm:block shrink-0"
              />
            )}
            <div className="flex items-baseline whitespace-nowrap">
              <span className="font-heading text-[18px] font-bold text-[#161822] tabular-nums">
                {metric.value}
              </span>
              <span className="text-[13px] text-[#7C8299] ml-[8px]">
                {metric.label}
              </span>
            </div>
          </Fragment>
        ))}
      </div>
    </header>
  );
}
