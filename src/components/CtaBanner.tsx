"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { VIEWPORT_ONCE, fadeUpVariant } from "@/lib/motion";

interface CtaBannerProps {
  onOpenEnquiry: (defaultService?: string) => void;
  onOpenResume: (defaultRole?: string) => void;
}

export default function CtaBanner({
  onOpenEnquiry,
  onOpenResume,
}: CtaBannerProps) {
  return (
    <section className="relative z-10 py-16 lg:py-20 px-5 sm:px-8 bg-white">
      <motion.div
        variants={fadeUpVariant}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        style={{
          background:
            "linear-gradient(135deg, #ECEFFF 0%, #F5F6FF 60%, #EEF0FF 100%)",
        }}
        className="max-w-[1320px] mx-auto rounded-[28px] border border-indigo-200/70 px-7 py-12 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
      >
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-white px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase shadow-sm">
            Partner With Virtus HR
          </span>
          <h2 className="mt-4 font-heading text-2xl sm:text-[2.125rem] font-bold tracking-[-0.025em] leading-[1.15] text-brand-ink">
            Ready to build stronger teams across India?
          </h2>
          <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
            Connect with our HR consultants in Siliguri and Kolkata for strategic
            advisory, staffing, or ethical recruitment support.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenEnquiry("HR Consulting")}
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-primary hover:bg-brand-primaryHover text-white px-7 py-3.5 text-[0.875rem] font-semibold shadow-pill transition-all duration-200 hover:-translate-y-0.5"
          >
            Hire a talent
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
          <button
            type="button"
            onClick={() => onOpenResume("General Candidate Registration")}
            className="inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-50 text-brand-ink border border-brand-ink/25 px-7 py-3.5 text-[0.875rem] font-semibold transition-colors duration-200"
          >
            Drop your resume
          </button>
        </div>
      </motion.div>
    </section>
  );
}
