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
    <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl py-14 px-6 text-center bg-white dark:bg-zinc-900/60">
      <div className="w-[48px] h-[48px] rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-400 flex items-center justify-center mx-auto mb-[14px]">
        <Icon className="w-[20px] h-[20px]" />
      </div>
      <h3 className="font-heading text-[15px] font-semibold text-zinc-950 dark:text-zinc-100">
        {title}
      </h3>
      <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-[6px] max-w-[380px] mx-auto leading-relaxed">
        {subtitle}
      </p>
      {action && <div className="mt-[16px]">{action}</div>}
    </div>
  );
}
