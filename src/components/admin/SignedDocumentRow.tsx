"use client";

import { useEffect, useState } from "react";
import { AlertCircle, ExternalLink, FileText, Loader2 } from "lucide-react";
import { getResumeFormatLabel } from "@/components/admin/adminStyles";
import { getSignedDocumentUrlAction } from "@/lib/actions/portalActions";

interface SignedDocumentRowProps {
  filePath?: string | null;
  fileName?: string | null;
  fallbackTitle: string;
  fallbackFormatLabel: string;
  fileSize?: string;
  buttonLabel: string;
  emptyLabel: string;
}

/**
 * Displays a stored private document card and resolves a 5-minute signed URL
 * on demand via `getSignedDocumentUrlAction` before opening a new tab.
 */
export default function SignedDocumentRow({
  filePath,
  fileName,
  fallbackTitle,
  fallbackFormatLabel,
  fileSize,
  buttonLabel,
  emptyLabel,
}: SignedDocumentRowProps) {
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOpening(false);
    setError(null);
  }, [filePath]);

  if (!filePath) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/70 px-[14px] py-[14px] text-[12.5px] text-zinc-500 dark:text-zinc-400">
        {emptyLabel}
      </div>
    );
  }

  const handleOpenDocument = async () => {
    if (opening) return;
    setError(null);
    setOpening(true);

    // Open blank window synchronously on click so browser popup blockers allow navigation after async await.
    const previewWindow = window.open("", "_blank");
    if (previewWindow) {
      previewWindow.opener = null;
      try {
        previewWindow.document.title = "Opening document...";
      } catch {
        // Ignore cross-context title assignment issues in restricted browsers.
      }
    }

    try {
      const result = await getSignedDocumentUrlAction(filePath);
      if (!result.success) {
        previewWindow?.close();
        setError(result.error);
        return;
      }

      if (previewWindow && !previewWindow.closed) {
        previewWindow.location.replace(result.url);
      } else {
        window.open(result.url, "_blank", "noopener,noreferrer");
      }
    } catch {
      previewWindow?.close();
      setError("Unable to open document right now. Please try again.");
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className="space-y-[8px]">
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 p-[14px] flex flex-wrap items-center justify-between gap-[12px]">
        <div className="flex items-center gap-[10px] min-w-0">
          <div className="w-[36px] h-[36px] rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 flex items-center justify-center shrink-0">
            <FileText className="w-[16px] h-[16px]" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-zinc-950 dark:text-zinc-100 truncate">
              {fileName ?? fallbackTitle}
            </p>
            <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
              {fileName
                ? getResumeFormatLabel(fileName)
                : fallbackFormatLabel}
              {fileSize ? ` · ${fileSize}` : " · Supabase Storage"}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={opening}
          onClick={() => void handleOpenDocument()}
          className="inline-flex items-center gap-[6px] px-[12px] py-[7px] rounded-lg bg-[#6366F1]/90 hover:bg-[#4B4AEF] disabled:opacity-70 disabled:cursor-not-allowed text-white text-[12px] font-medium transition-colors shrink-0 cursor-pointer"
        >
          {opening ? (
            <>
              <Loader2 className="w-[13px] h-[13px] animate-spin" />
              <span>Preparing link...</span>
            </>
          ) : (
            <>
              <span>{buttonLabel}</span>
              <ExternalLink className="w-[13px] h-[13px]" />
            </>
          )}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-[7px] rounded-xl bg-red-50 dark:bg-rose-500/10 border border-red-200/80 dark:border-rose-500/30 px-[12px] py-[8px] text-[12px] text-red-700 dark:text-rose-300"
        >
          <AlertCircle className="w-[14px] h-[14px] shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
