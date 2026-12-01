"use client";

import { useEffect, useRef } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  PhoneCall,
  SearchCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { useAdminData } from "@/components/admin/AdminContext";
import type { RecruiterRequest, RecruiterRequestStatus } from "@/types/admin";

export interface RequisitionMenuAnchor {
  requisition: RecruiterRequest;
  rect: {
    top: number;
    bottom: number;
    right: number;
  };
}

interface RequisitionRowActionMenuProps {
  anchor: RequisitionMenuAnchor | null;
  copiedRequisitionId: string | null;
  onClose: () => void;
  onViewDetails: (requisition: RecruiterRequest) => void;
  onCopyEmail: (requisition: RecruiterRequest) => void;
  onChangeStatus: (id: string, status: RecruiterRequestStatus) => void;
  onRequestDelete: (requisition: RecruiterRequest) => void;
}

const QUICK_STATUS_ITEMS: ReadonlyArray<{
  status: RecruiterRequestStatus;
  label: string;
  icon: typeof PhoneCall;
}> = [
  { status: "Contacted", label: "Mark Contacted", icon: PhoneCall },
  { status: "Sourcing", label: "Move to Sourcing", icon: SearchCheck },
  { status: "Shortlist Sent", label: "Shortlist Sent", icon: CheckCircle2 },
  { status: "Closed", label: "Close Mandate", icon: XCircle },
];

const MENU_WIDTH = 216;
const ESTIMATED_MENU_HEIGHT = 296;

/** Floating row action dropdown anchored via fixed coordinates to prevent table clipping. */
export default function RequisitionRowActionMenu({
  anchor,
  copiedRequisitionId,
  onClose,
  onViewDetails,
  onCopyEmail,
  onChangeStatus,
  onRequestDelete,
}: RequisitionRowActionMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const { userRole } = useAdminData();
  const isSuperAdmin = userRole === "super_admin";

  useEffect(() => {
    if (!anchor) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (menuRef.current?.contains(target)) return;
      if (target.closest('[data-requisition-menu-trigger="true"]')) return;
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const handleViewportChange = () => onClose();

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleViewportChange, true);
    window.addEventListener("resize", handleViewportChange);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleViewportChange, true);
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [anchor, onClose]);

  if (!anchor || typeof window === "undefined") return null;

  const { requisition, rect } = anchor;
  const isCopied = copiedRequisitionId === requisition.id;

  const left = Math.max(
    12,
    Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 12)
  );
  const openUpward =
    window.innerHeight - rect.bottom < ESTIMATED_MENU_HEIGHT &&
    rect.top > ESTIMATED_MENU_HEIGHT;

  const positionStyle: React.CSSProperties = openUpward
    ? { left, bottom: window.innerHeight - rect.top + 6, width: MENU_WIDTH }
    : { left, top: rect.bottom + 6, width: MENU_WIDTH };

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={`Actions for ${requisition.companyName}`}
      style={positionStyle}
      onClick={(e) => e.stopPropagation()}
      className="fixed z-40 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#18181B] p-1.5 shadow-lg text-left"
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onViewDetails(requisition);
          onClose();
        }}
        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12.5px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.06] hover:text-zinc-950 dark:hover:text-white transition-colors"
      >
        <Eye className="w-[15px] h-[15px] text-zinc-400 dark:text-zinc-500 shrink-0" />
        <span>View Details</span>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={() => onCopyEmail(requisition)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[12.5px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.06] hover:text-zinc-950 dark:hover:text-white transition-colors"
      >
        <span className="inline-flex items-center gap-2.5 min-w-0">
          {isCopied ? (
            <Check className="w-[15px] h-[15px] text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <Copy className="w-[15px] h-[15px] text-zinc-400 dark:text-zinc-500 shrink-0" />
          )}
          <span>{isCopied ? "Email Copied" : "Copy Contact Email"}</span>
        </span>
      </button>

      <div className="my-1 border-t border-zinc-200/70 dark:border-zinc-800" />

      {QUICK_STATUS_ITEMS.map((item) => {
        const Icon = item.icon;
        const isCurrent = requisition.status === item.status;
        return (
          <button
            key={item.status}
            type="button"
            role="menuitem"
            disabled={isCurrent}
            onClick={() => {
              onChangeStatus(requisition.id, item.status);
              onClose();
            }}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[12.5px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.06] hover:text-zinc-950 dark:hover:text-white disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <Icon className="w-[15px] h-[15px] text-zinc-400 dark:text-zinc-500 shrink-0" />
              <span className="truncate">{item.label}</span>
            </span>
            {isCurrent && (
              <Check className="w-3.5 h-3.5 text-[#4B4AEF] dark:text-indigo-400 shrink-0" />
            )}
          </button>
        );
      })}

      {isSuperAdmin && (
        <>
          <div className="my-1 border-t border-zinc-200/70 dark:border-zinc-800" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onRequestDelete(requisition);
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12.5px] font-medium text-red-600 dark:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-[15px] h-[15px] shrink-0" />
            <span>Delete Requisition</span>
          </button>
        </>
      )}
    </div>
  );
}
