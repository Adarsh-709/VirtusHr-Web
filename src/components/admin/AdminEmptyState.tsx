import type { LucideIcon } from "lucide-react";

interface AdminEmptyStateProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export default function AdminEmptyState({
  icon: Icon,
  title,
  subtitle = "Submissions from the Virtus HR website will appear here automatically.",
  action,
}: AdminEmptyStateProps) {
  return (
    <div className="border border-[#ECEEF4] rounded-2xl py-14 px-6 text-center bg-white">
      <div className="w-[48px] h-[48px] rounded-full bg-[#F3F4FF] text-[#4B4AEF] flex items-center justify-center mx-auto mb-[14px]">
        <Icon className="w-[20px] h-[20px]" />
      </div>
      <h3 className="font-heading text-[15px] font-semibold text-[#161822]">
        {title}
      </h3>
      <p className="text-[13px] text-[#8E95AA] mt-[6px] max-w-[380px] mx-auto leading-relaxed">
        {subtitle}
      </p>
      {action && <div className="mt-[16px]">{action}</div>}
    </div>
  );
}
