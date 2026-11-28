"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_OUT_QUINT } from "@/lib/motion";

interface SlideOverOverlayProps {
  open: boolean;
  onClose: () => void;
  maxWidthClass?: string;
  ariaLabel: string;
  children: React.ReactNode;
}

/** Shared Escape-key, scroll-lock, and slide-over drawer container. */
export default function SlideOverOverlay({
  open,
  onClose,
  maxWidthClass = "max-w-[540px]",
  ariaLabel,
  children,
}: SlideOverOverlayProps) {
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#161822]/30 backdrop-blur-[2px]"
          />

          <motion.div
            data-lenis-prevent
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: EASE_OUT_QUINT }}
            className={`relative z-10 w-full ${maxWidthClass} bg-white h-full shadow-[0_20px_60px_-15px_rgba(22,24,34,0.18)] border-l border-[#ECEEF4] flex flex-col overflow-hidden`}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
