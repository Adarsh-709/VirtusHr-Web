"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, FileText, Trash2, Upload, X } from "lucide-react";
import { EASE_OUT_QUINT } from "@/lib/motion";

interface ResumeModalProps {
  open: boolean;
  defaultRole: string;
  onClose: () => void;
}

export default function ResumeModal({
  open,
  defaultRole,
  onClose,
}: ResumeModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState(defaultRole || "General Candidate Registration");
  const [fileName, setFileName] = useState<string>("");
  const [fileSize, setFileSize] = useState<string>("");

  useEffect(() => {
    if (open) {
      setSubmitted(false);
      setRole(defaultRole || "General Candidate Registration");
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, defaultRole]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const kb = Math.max(1, Math.round(file.size / 1024));
    setFileSize(kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#131520]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <motion.div
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: EASE_OUT_QUINT }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain subtle-scroll rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200/80 relative"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {!submitted ? (
              <>
                <span className="inline-block rounded-full bg-brand-primarySoft px-3 py-1 text-[0.6875rem] font-semibold tracking-[0.06em] text-brand-primary uppercase">
                  Zero-Fee Candidate Network
                </span>
                <h2
                  id="resume-modal-title"
                  className="mt-3 font-heading text-2xl font-bold text-brand-ink"
                >
                  Drop Your Resume
                </h2>
                <p className="mt-1.5 text-[0.875rem] text-brand-inkMuted">
                  Applying for:{" "}
                  <span className="font-semibold text-brand-ink">{role}</span>
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitted(true);
                  }}
                  className="mt-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 ..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Resume / CV (PDF or DOCX)
                    </label>
                    {!fileName ? (
                      <label className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 hover:border-brand-primary bg-brand-surface px-4 py-6 text-center cursor-pointer transition-colors">
                        <Upload className="w-5 h-5 text-brand-primary mb-2" />
                        <span className="text-[0.84375rem] font-medium text-brand-ink">
                          Click to upload your resume
                        </span>
                        <span className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                          PDF, DOC, or DOCX up to 5MB
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    ) : (
                      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-brand-surface px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="w-5 h-5 text-brand-primary shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-brand-ink truncate">
                              {fileName}
                            </p>
                            <p className="text-xs text-brand-inkMuted">{fileSize}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFileName("");
                            setFileSize("");
                          }}
                          aria-label="Remove file"
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-[0.75rem] text-brand-inkMuted">
                    Protected under GDPR-aligned privacy standards. Virtus HR Solutions
                    never charges candidates any recruitment fee.
                  </p>

                  <button
                    type="submit"
                    className="w-full rounded-full bg-brand-ink hover:bg-brand-primary text-white py-3.5 text-sm font-semibold transition-colors duration-200"
                  >
                    Submit Resume
                  </button>
                </form>
              </>
            ) : (
              <div className="py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-brand-primarySoft text-brand-primary flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="mt-4 font-heading text-xl font-bold text-brand-ink">
                  Resume Submitted
                </h3>
                <p className="mt-2 text-sm text-brand-inkMuted max-w-sm mx-auto">
                  Thank you, {fullName || "Candidate"}. Your profile has been logged
                  for <span className="font-semibold text-brand-ink">{role}</span>.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 rounded-full bg-brand-ink hover:bg-brand-primary text-white px-6 py-2.5 text-xs font-semibold transition-colors"
                >
                  Done
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
