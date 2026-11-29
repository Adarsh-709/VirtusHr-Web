"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Trash2, X } from "lucide-react";
import type { PortalMutationResult, RecruiterRequest } from "@/types/admin";

interface RequisitionDeleteModalProps {
  requisition: RecruiterRequest | null;
  onCancel: () => void;
  onConfirmDelete: (id: string) => Promise<PortalMutationResult>;
}

/** Confirmation modal for permanently deleting a client requisition and its stored JD file. */
export default function RequisitionDeleteModal({
  requisition,
  onCancel,
  onConfirmDelete,
}: RequisitionDeleteModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setDeleting(false);
    setErrorMsg(null);
  }, [requisition?.id]);

  useEffect(() => {
    if (!requisition) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [requisition, deleting, onCancel]);

  if (!requisition) return null;

  const handleConfirm = async () => {
    if (deleting) return;
    setErrorMsg(null);
    setDeleting(true);
    const result = await onConfirmDelete(requisition.id);
    setDeleting(false);
    if (!result.success) {
      setErrorMsg(result.error ?? "Unable to delete requisition right now.");
      return;
    }
    onCancel();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-requisition-title"
    >
      <div
        onClick={() => {
          if (!deleting) onCancel();
        }}
        className="fixed inset-0 bg-zinc-950/40 dark:bg-black/65 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-[420px] rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141417] p-6 shadow-2xl text-zinc-950 dark:text-zinc-100">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-rose-500/15 border border-red-200/80 dark:border-rose-500/30 text-red-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Trash2 className="w-[18px] h-[18px]" />
            </div>
            <div>
              <h2
                id="delete-requisition-title"
                className="font-heading text-[16px] font-bold text-zinc-950 dark:text-white"
              >
                Delete Requisition
              </h2>
              <p className="text-[12px] text-zinc-500 dark:text-zinc-400">
                This action is permanent
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            aria-label="Close delete confirmation"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-[13.5px] leading-relaxed text-zinc-600 dark:text-zinc-300">
          Permanently delete requisition from{" "}
          <span className="font-semibold text-zinc-950 dark:text-white">
            {requisition.companyName}
          </span>
          ? This cannot be undone.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 dark:border-rose-500/30 bg-red-50 dark:bg-rose-500/10 px-3 py-2 text-[12.5px] text-red-700 dark:text-rose-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="h-9 px-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 text-[13px] font-medium text-zinc-700 dark:text-zinc-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleConfirm()}
            className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 text-[13px] font-medium text-white inline-flex items-center gap-2 transition-colors"
          >
            {deleting ? (
              <>
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <span>Delete</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
