"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
} from "lucide-react";
import { SERVICES, type ServiceItem } from "@/data/siteData";
import {
  VIEWPORT_ONCE,
  cardItemVariant,
  fadeUpVariant,
  staggerContainer,
} from "@/lib/motion";

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

const CARD_SURFACES: Record<ServiceItem["id"], string> = {
  "hr-consulting": "bg-[#FDECEF] border-[#F6D5DC]/75",
  "recruitment-staffing": "bg-[#EAF2FC] border-[#D4E4F8]/75",
  "hire-from-india": "bg-[#E7F6F0] border-[#CEEADF]/75",
};

function AdvisoryPreview() {
  const modules = [
    { label: "Org Design & Roles", tag: "Structure", Icon: Layers },
    { label: "Performance & KPIs", tag: "Alignment", Icon: Target },
    { label: "Compensation & ESOP", tag: "Retention", Icon: Award },
  ];

  return (
    <div className="flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
        <span className="text-[0.8125rem] font-bold text-brand-ink">
          Advisory Modules
        </span>
        <span className="rounded-full bg-brand-primarySoft text-brand-primary px-2.5 py-0.5 text-[0.6875rem] font-semibold">
          Active Scope
        </span>
      </div>

      <ul className="mt-3.5 space-y-2.5">
        {modules.map(({ label, tag, Icon }) => (
          <li
            key={label}
            className="flex items-center justify-between gap-2.5 rounded-xl bg-brand-surface/80 border border-slate-100 px-3 py-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-brand-primarySoft flex items-center justify-center shrink-0">
                <Icon className="w-3.5 h-3.5 text-brand-primary" strokeWidth={2} />
              </div>
              <span className="text-[0.78125rem] font-semibold text-brand-ink truncate">
                {label}
              </span>
            </div>
            <span className="rounded-full bg-white border border-slate-200/80 px-2.5 py-0.5 text-[0.6875rem] font-medium text-brand-inkMuted shrink-0">
              {tag}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PipelinePreview() {
  const channels = [
    { label: "Direct Search", dotColor: "bg-brand-primary" },
    { label: "RPO & Bulk Hiring", dotColor: "bg-[#7A7CF4]" },
    { label: "Campus & Lateral", dotColor: "bg-[#C7CAFF]" },
  ];

  return (
    <div className="flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
        <span className="text-[0.8125rem] font-bold text-brand-ink">
          Candidate Pipeline
        </span>
        <span className="rounded-full bg-brand-primarySoft text-brand-primary px-2.5 py-0.5 text-[0.6875rem] font-semibold">
          100% Ethical
        </span>
      </div>

      <div className="mt-3.5 flex items-center gap-3.5 rounded-xl bg-brand-surface/80 border border-slate-100 px-3 py-2.5">
        <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 44 44" className="w-full h-full -rotate-90" aria-hidden="true">
            <circle
              cx="22"
              cy="22"
              r="17"
              fill="none"
              stroke="#C7CAFF"
              strokeWidth="5"
            />
            <circle
              cx="22"
              cy="22"
              r="17"
              fill="none"
              stroke="#4B4AEF"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="76 107"
            />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-[0.78125rem] font-bold text-brand-ink leading-tight">
            Pre-Vetted
          </p>
          <p className="text-[0.6875rem] font-medium text-brand-inkMuted mt-0.5">
            Talent Pool
          </p>
        </div>
      </div>

      <ul className="mt-2.5 space-y-1.5">
        {channels.map((channel) => (
          <li
            key={channel.label}
            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[0.78125rem] font-medium text-brand-ink bg-slate-50/70 border border-slate-100/80"
          >
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${channel.dotColor} shrink-0`} />
              <span>{channel.label}</span>
            </div>
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-primary/75 shrink-0" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function OnboardingPreview() {
  return (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-center justify-between gap-1.5 pb-3.5 border-b border-slate-100">
        <span className="text-[0.8125rem] font-bold text-brand-ink">
          India Hiring Hubs
        </span>
        <span className="inline-flex items-center gap-1 text-[0.6875rem] font-medium text-brand-inkMuted">
          <MapPin className="w-3 h-3 text-brand-primary shrink-0" />
          Siliguri · Kolkata · Pan-India
        </span>
      </div>

      <ul className="mt-3.5 space-y-2.5">
        <li className="flex items-center gap-2.5 rounded-xl bg-brand-surface/80 border border-slate-100 px-3 py-2.5">
          <div className="w-7 h-7 rounded-lg bg-brand-primarySoft flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-3.5 h-3.5 text-brand-primary" strokeWidth={2} />
          </div>
          <span className="text-[0.78125rem] font-semibold text-brand-ink">
            Compliance &amp; Terms Check
          </span>
        </li>

        <li className="flex items-center gap-2.5 rounded-xl bg-brand-surface/80 border border-slate-100 px-3 py-2.5">
          <div className="w-7 h-7 rounded-lg bg-brand-primarySoft flex items-center justify-center shrink-0">
            <UserCheck className="w-3.5 h-3.5 text-brand-primary" strokeWidth={2} />
          </div>
          <span className="text-[0.78125rem] font-semibold text-brand-ink">
            Workforce Onboarding
          </span>
        </li>

        <li className="flex items-center justify-between gap-2.5 rounded-xl bg-brand-primary px-3 py-2.5 text-white shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-4 h-4 text-white/95 shrink-0" strokeWidth={2} />
            <span className="text-[0.78125rem] font-semibold truncate">
              Zero-Fee Candidate Protection
            </span>
          </div>
          <span className="text-[0.625rem] font-bold uppercase tracking-wider text-white/90 shrink-0">
            Active
          </span>
        </li>
      </ul>
    </div>
  );
}

function ServicePreviewPanel({ id }: { id: ServiceItem["id"] }) {
  if (id === "hr-consulting") return <AdvisoryPreview />;
  if (id === "recruitment-staffing") return <PipelinePreview />;
  return <OnboardingPreview />;
}

export default function ServicesSection({
  onSelectService,
}: ServicesSectionProps) {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="services"
      className="py-6 sm:py-8 px-4 sm:px-7 lg:px-10 bg-white"
    >
      <div className="max-w-[1320px] mx-auto relative overflow-hidden rounded-[28px] sm:rounded-[36px] bg-gradient-to-b from-[#EEF0FF]/90 via-[#F5F6FC] to-[#F7F8FC] border border-indigo-100/80 px-5 sm:px-10 lg:px-12 pt-14 sm:pt-16 pb-12 sm:pb-16">
        {/* Subtle upper architectural line overlay */}
        <div
          aria-hidden="true"
          style={{
            maskImage: "linear-gradient(to bottom, black 50%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 50%, transparent 100%)",
          }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden z-0"
        >
          <svg
            viewBox="0 0 1320 420"
            fill="none"
            preserveAspectRatio="xMidYMin slice"
            className="w-full h-full"
          >
            <path
              d="M-20 56 L 230 56 L 340 166 L 470 166"
              stroke="#B8BDF5"
              strokeWidth="1.25"
              strokeOpacity="0.5"
            />
            <path
              d="M-20 112 L 165 112 L 260 207 L 375 207"
              stroke="#B8BDF5"
              strokeWidth="1.25"
              strokeOpacity="0.38"
            />
            <path
              d="M1340 56 L 1090 56 L 980 166 L 850 166"
              stroke="#B8BDF5"
              strokeWidth="1.25"
              strokeOpacity="0.5"
            />
            <path
              d="M1340 112 L 1155 112 L 1060 207 L 945 207"
              stroke="#B8BDF5"
              strokeWidth="1.25"
              strokeOpacity="0.38"
            />
          </svg>
        </div>

        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="relative z-10 max-w-2xl mx-auto text-center mb-12 sm:mb-14"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-indigo-100/80 shadow-sm px-3.5 py-1 text-[0.71875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
            <Sparkles className="w-3.5 h-3.5 text-brand-primary" strokeWidth={2} />
            HR Services
          </span>
          <h2 className="mt-4 font-heading text-3xl sm:text-[2.625rem] font-bold tracking-[-0.03em] leading-[1.12] text-brand-ink">
            End-to-End HR Solutions
          </h2>
          <p className="mt-3.5 max-w-xl mx-auto text-[0.96875rem] text-brand-inkMuted leading-relaxed">
            Comprehensive HR consulting, staffing, and workforce solutions built to
            help organizations grow across India.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
        >
          {SERVICES.map((service) => {
            const surfaceClass =
              CARD_SURFACES[service.id] ?? "bg-brand-primarySoft border-indigo-100";

            return (
              <motion.article
                key={service.id}
                variants={cardItemVariant}
                className={`group relative rounded-[26px] border pt-8 px-6 sm:px-7 pb-0 overflow-hidden flex flex-col justify-between transition-transform duration-300 ${surfaceClass} ${
                  reducedMotion ? "" : "hover:-translate-y-1"
                }`}
              >
                <div>
                  <h3 className="font-heading text-[1.375rem] font-bold tracking-[-0.02em] text-brand-ink">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-[0.90625rem] leading-[1.65] text-brand-inkMuted">
                    {service.description}
                  </p>

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="inline-flex items-center gap-1.5 text-[0.84375rem] font-semibold text-brand-ink group-hover:text-brand-primary transition-colors duration-200 focus:outline-none focus-visible:underline after:absolute after:inset-0 after:z-10"
                    >
                      <span>Explore {service.title}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>

                <div
                  className={`bg-white rounded-t-2xl p-5 shadow-sm border border-white/80 mt-7 min-h-[14.25rem] transition-transform duration-300 ${
                    reducedMotion ? "" : "group-hover:-translate-y-0.5"
                  }`}
                >
                  <ServicePreviewPanel id={service.id} />
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
