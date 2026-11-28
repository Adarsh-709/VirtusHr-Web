"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ExternalLink, X } from "lucide-react";
import { SITE_INFO } from "@/data/siteData";
import { EASE_OUT_QUINT } from "@/lib/motion";

interface EnquiryModalProps {
  open: boolean;
  defaultService: string;
  onClose: () => void;
}

const SERVICE_OPTIONS = [
  "Recruitment & Staffing",
  "HR Consulting",
  "Hire from India",
  "RPO Services",
  "Organizational Design & ESOP",
  "Policy & Compliance",
];

export default function EnquiryModal({
  open,
  defaultService,
  onClose,
}: EnquiryModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(defaultService || "Recruitment & Staffing");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (open) {
      setSubmitted(false);
      setService(defaultService || "Recruitment & Staffing");
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, defaultService]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const whatsappUrl = `https://wa.me/${SITE_INFO.whatsappNumber}?text=${encodeURIComponent(
    `Hello Virtus HR Solutions, I am ${name || "reaching out"} regarding ${service}${
      company ? ` for ${company}` : ""
    }.`
  )}`;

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
            aria-labelledby="enquiry-modal-title"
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
                  Employer &amp; Consulting Enquiry
                </span>
                <h2
                  id="enquiry-modal-title"
                  className="mt-3 font-heading text-2xl font-bold text-brand-ink"
                >
                  Find Your Next Hire
                </h2>
                <p className="mt-1.5 text-[0.875rem] text-brand-inkMuted">
                  Share your hiring or HR advisory requirements and our team will reach
                  out promptly.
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
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Organization
                      </label>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Company name"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Work Email *
                      </label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary"
                      />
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
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Service Area
                    </label>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:outline-none focus:border-brand-primary"
                    >
                      {!SERVICE_OPTIONS.includes(service) && (
                        <option value={service}>{service}</option>
                      )}
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Brief Overview
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Roles you're hiring for, team size, or HR consulting goals..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-full bg-brand-primary hover:bg-brand-primaryHover text-white py-3.5 text-sm font-semibold shadow-pill transition-colors duration-200"
                  >
                    Submit Enquiry
                  </button>
                </form>
              </>
            ) : (
              <div className="py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-brand-primarySoft text-brand-primary flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="mt-4 font-heading text-xl font-bold text-brand-ink">
                  Enquiry Received
                </h3>
                <p className="mt-2 text-sm text-brand-inkMuted max-w-sm mx-auto">
                  Thank you, {name || "there"}. Your enquiry regarding{" "}
                  <span className="font-semibold text-brand-ink">{service}</span> has
                  been recorded for this demo.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-brand-primary hover:bg-brand-primaryHover text-white px-5 py-2.5 text-xs font-semibold transition-colors"
                  >
                    Message on WhatsApp
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full bg-slate-100 hover:bg-slate-200 text-brand-ink px-5 py-2.5 text-xs font-semibold transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
