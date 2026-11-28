"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Globe,
  Layers,
  Monitor,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  User,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import ScrollProgressIndicator from "@/components/ScrollProgressIndicator";
import Footer from "@/components/Footer";
import EnquiryModal from "@/components/EnquiryModal";
import ResumeModal from "@/components/ResumeModal";
import DottedIndiaMap from "@/components/DottedIndiaMap";
import { FloatingHex3D } from "@/components/BrandMarks";
import { GlowButton } from "@/components/ui/glow-button";
import {
  EASE_OUT_QUINT,
  VIEWPORT_ONCE,
  cardItemVariant,
  fadeUpVariant,
  staggerContainer,
} from "@/lib/motion";

const OVERVIEW_CARDS = [
  {
    title: "End-to-End Recruitment",
    text: "From job profiling to onboarding, we manage the complete hiring lifecycle.",
    Icon: Clock,
  },
  {
    title: "Flexible Staffing Models",
    text: "Permanent, contract, and project-based staffing to match your business needs.",
    Icon: Users,
  },
  {
    title: "Industry-Aligned Sourcing",
    text: "Talent sourcing strategies tailored to your industry requirements.",
    Icon: Layers,
  },
  {
    title: "Quality Over Volume",
    text: "Focused on delivering the right candidates, not just filling positions.",
    Icon: CheckCircle2,
  },
];

const APPROACH_STEPS = [
  {
    step: "1",
    title: "Requirement Understanding",
    text: "Deep dive into role specifications and organizational culture",
  },
  {
    step: "2",
    title: "Talent Mapping",
    text: "Strategic sourcing from our network and industry channels",
  },
  {
    step: "3",
    title: "Screening",
    text: "Rigorous evaluation and shortlisting of qualified candidates",
  },
  {
    step: "4",
    title: "Interview Coordination",
    text: "Seamless scheduling and feedback management",
  },
  {
    step: "5",
    title: "Onboarding Support",
    text: "Selection assistance and smooth transition facilitation",
  },
];

const STAFFING_TYPES = [
  {
    title: "Permanent Staffing",
    text: "Full-time employee recruitment for long-term organizational roles. We identify candidates who align with your culture and growth plans.",
    Icon: User,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "Contract Staffing",
    text: "Temporary workforce solutions for defined periods. Ideal for seasonal demands, project coverage, or interim requirements.",
    Icon: Calendar,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Project-Based Hiring",
    text: "Specialized talent for specific projects with defined scope and timelines. Scale your team for project delivery without long-term commitments.",
    Icon: BookOpen,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
  {
    title: "Volume Hiring",
    text: "Large-scale recruitment for rapid expansion or new facility setups. Structured processes to efficiently hire multiple candidates.",
    Icon: Users,
    surfaceClass: "bg-[#F7F8FC] border-indigo-100/80",
  },
  {
    title: "Specialized Roles",
    text: "Executive search and niche skill recruitment for hard-to-fill positions. Targeted sourcing for leadership and technical specialists.",
    Icon: Star,
    surfaceClass: "bg-[#EEF0FF]/70 border-indigo-100/80",
  },
];

const INDUSTRIES_COVERED = [
  { title: "Manufacturing", Icon: Building2 },
  { title: "IT and Services", Icon: Monitor },
  { title: "Healthcare", Icon: Activity },
  { title: "Logistics", Icon: Truck },
  { title: "Retail", Icon: ShoppingBag },
  { title: "Corporate", Icon: Briefcase },
];

const WHY_ITEMS = [
  {
    title: "Experienced Recruitment Team",
    text: "Seasoned recruiters with deep industry knowledge and sourcing expertise.",
    Icon: Users,
  },
  {
    title: "Ethical and Transparent Hiring",
    text: "Commitment to fair practices and clear communication throughout the process.",
    Icon: ShieldCheck,
  },
  {
    title: "Strong Employer Network",
    text: "Established relationships with quality employers across industries.",
    Icon: Globe,
  },
  {
    title: "Structured Evaluation Process",
    text: "Rigorous candidate assessment ensuring quality and fit.",
    Icon: CheckSquare,
  },
  {
    title: "Long-Term Hiring Partnership",
    text: "We build lasting relationships focused on your continued success.",
    Icon: CheckCircle2,
  },
];

export default function RecruitmentStaffingClient() {
  const reducedMotion = Boolean(useReducedMotion());

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryService, setEnquiryService] = useState("Recruitment & Staffing");

  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeRole, setResumeRole] = useState("General Candidate Registration");

  const footerRef = useRef<HTMLElement>(null);
  const footerRevealRef = useRef<HTMLDivElement>(null);
  const [footerHeight, setFooterHeight] = useState(0);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return;

    const updateHeight = () => {
      const nextHeight = footerEl.offsetHeight;
      setFooterHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    };

    updateHeight();

    const observer = new ResizeObserver(() => {
      updateHeight();
    });
    observer.observe(footerEl);

    return () => observer.disconnect();
  }, []);

  const openEnquiry = (service = "Recruitment & Staffing") => {
    setEnquiryService(service);
    setEnquiryOpen(true);
  };

  const openResume = (role = "General Candidate Registration") => {
    setResumeRole(role);
    setResumeOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Navbar onOpenEnquiry={openEnquiry} />
      <ScrollProgressIndicator />

      <main className="relative z-10 bg-white">
        {/* Hero */}
        <section
          style={{
            background:
              "linear-gradient(180deg, #DDE1FF 0%, #EBEEFF 38%, #F6F7FF 72%, #FFFFFF 100%)",
          }}
          className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 px-5 sm:px-8"
        >
          <DottedIndiaMap />

          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none select-none"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 0.9, scale: 1 }}
              transition={{ duration: 0.7, ease: EASE_OUT_QUINT }}
              className="absolute top-[22%] left-[7%] -rotate-12"
            >
              <FloatingHex3D variant="left" className="w-20 h-20" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 0.9, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.12, ease: EASE_OUT_QUINT }}
              className="absolute bottom-[16%] right-[7%] rotate-12"
            >
              <FloatingHex3D variant="right" className="w-24 h-24" />
            </motion.div>
          </div>

          <div className="relative z-10 max-w-[900px] mx-auto text-center">
            <div className="mb-6">
              <Link
                href="/hr-services"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-inkMuted hover:text-brand-primary transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to HR Services
              </Link>
            </div>

            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_QUINT }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-indigo-100/80 shadow-sm px-4 py-1.5 text-[0.71875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-primary" strokeWidth={2} />
              HR Services
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT_QUINT }}
              className="mt-5 font-heading text-[2.4rem] sm:text-[3.375rem] lg:text-[3.875rem] font-bold tracking-[-0.038em] leading-[1.08] text-brand-ink"
            >
              Recruitment and Staffing Solutions
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_QUINT }}
              className="mt-6 max-w-2xl mx-auto text-[0.96875rem] sm:text-[1.0625rem] leading-[1.68] text-brand-inkMuted"
            >
              Virtus HR Solutions helps organizations attract, evaluate, and hire the
              right talent through structured and ethical recruitment practices.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT_QUINT }}
              className="mt-9 flex justify-center"
            >
              <GlowButton
                type="button"
                trigger="hover"
                colors={["#4B4AEF", "#8A89FF"]}
                onClick={() => openEnquiry("Recruitment & Staffing")}
                className={`group !bg-[#1C1D24] !px-8 !py-4 text-[0.90625rem] !font-semibold shadow-[0_14px_28px_-12px_rgba(22,24,34,0.45)] transition-transform duration-200 ${
                  reducedMotion ? "" : "hover:-translate-y-0.5"
                }`}
              >
                Talk to an HR Consultant
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </GlowButton>
            </motion.div>
          </div>
        </section>

        {/* Service Overview */}
        <section className="py-10 sm:py-14 px-5 sm:px-8 bg-white">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Service Overview
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Comprehensive Recruitment Support
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We provide end-to-end recruitment solutions designed to connect your
                organization with qualified, reliable talent.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {OVERVIEW_CARDS.map(({ title, text, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className="rounded-[24px] bg-brand-surface border border-slate-200/75 p-6"
                >
                  <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center">
                    <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-brand-ink">
                    {title}
                  </h3>
                  <p className="mt-2 text-[0.875rem] text-brand-inkMuted leading-relaxed">
                    {text}
                  </p>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Our Process: 5 Steps */}
        <section className="py-12 sm:py-16 px-5 sm:px-8 bg-brand-surface border-y border-slate-200/60">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-block rounded-full bg-white border border-indigo-100/80 shadow-sm px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Our Process
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] text-brand-ink">
                Our Recruitment Approach
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                A structured, transparent process that ensures quality hires every
                time.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5"
            >
              {APPROACH_STEPS.map(({ step, title, text }) => (
                <motion.article
                  key={step}
                  variants={cardItemVariant}
                  className="rounded-[22px] bg-white border border-slate-200/75 p-6 shadow-sm flex flex-col"
                >
                  <div className="w-10 h-10 rounded-full bg-brand-primary text-white font-heading text-sm font-bold flex items-center justify-center shadow-pill">
                    {step}
                  </div>
                  <h3 className="mt-4 font-heading text-base font-bold text-brand-ink">
                    {title}
                  </h3>
                  <p className="mt-2 text-[0.84375rem] text-brand-inkMuted leading-relaxed">
                    {text}
                  </p>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Types of Staffing Solutions */}
        <section className="py-12 sm:py-16 px-5 sm:px-8 bg-white">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Staffing Solutions
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Types of Staffing Solutions
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Flexible staffing models designed to meet diverse business
                requirements.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {STAFFING_TYPES.map(({ title, text, Icon, surfaceClass }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className={`rounded-[26px] border p-7 transition-transform duration-300 ${surfaceClass} ${
                    reducedMotion ? "" : "hover:-translate-y-1"
                  }`}
                >
                  <div className="w-11 h-11 rounded-2xl bg-white shadow-sm flex items-center justify-center">
                    <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                  </div>
                  <h3 className="mt-5 font-heading text-[1.25rem] font-bold tracking-[-0.02em] text-brand-ink">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-[0.90625rem] leading-[1.65] text-brand-inkMuted">
                    {text}
                  </p>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Industries and Roles Covered */}
        <section className="py-6 sm:py-8 px-4 sm:px-7 lg:px-10 bg-white">
          <div className="max-w-[1320px] mx-auto relative overflow-hidden rounded-[28px] sm:rounded-[36px] bg-gradient-to-b from-[#EEF0FF]/90 via-[#F5F6FC] to-[#F7F8FC] border border-indigo-100/80 px-5 sm:px-10 lg:px-12 pt-14 sm:pt-16 pb-12 sm:pb-16">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-indigo-100/80 shadow-sm px-3.5 py-1 text-[0.71875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Industries
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] leading-[1.12] text-brand-ink">
                Industries and Roles Covered
              </h2>
              <p className="mt-3.5 max-w-xl mx-auto text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We recruit across diverse sectors, delivering talent that meets
                industry-specific requirements.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
            >
              {INDUSTRIES_COVERED.map(({ title, Icon }) => (
                <motion.div
                  key={title}
                  variants={cardItemVariant}
                  className="rounded-2xl bg-white border border-slate-200/75 p-5 text-center flex flex-col items-center justify-center gap-3 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-primarySoft flex items-center justify-center">
                    <Icon className="w-4 h-4 text-brand-primary" strokeWidth={2} />
                  </div>
                  <h3 className="font-heading text-sm font-bold text-brand-ink">
                    {title}
                  </h3>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Why Virtus HR Solutions */}
        <section className="py-12 sm:py-16 px-5 sm:px-8 bg-white">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Why Choose Us
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Why Virtus HR Solutions
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We bring experience, integrity, and commitment to every recruitment
                engagement.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {WHY_ITEMS.map(({ title, text, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className="flex items-start gap-4 rounded-[22px] bg-brand-surface border border-slate-200/75 p-6"
                >
                  <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-bold text-brand-ink">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-[0.90625rem] text-brand-inkMuted leading-relaxed">
                      {text}
                    </p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CTA Banner */}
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
              <h2 className="font-heading text-2xl sm:text-[2.125rem] font-bold tracking-[-0.025em] leading-[1.15] text-brand-ink">
                Build a Reliable Workforce with Virtus HR Solutions
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                Partner with us for structured, ethical recruitment that delivers the
                right talent for your organization.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <GlowButton
                type="button"
                trigger="hover"
                colors={["#4B4AEF", "#8A89FF"]}
                onClick={() => openEnquiry("Recruitment & Staffing")}
                className={`group !bg-[#1C1D24] !px-7 !py-3.5 text-[0.875rem] !font-semibold shadow-pill transition-transform duration-200 ${
                  reducedMotion ? "" : "hover:-translate-y-0.5"
                }`}
              >
                Talk to an HR Consultant
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </GlowButton>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-50 text-brand-ink border border-brand-ink/25 px-7 py-3.5 text-[0.875rem] font-semibold transition-colors duration-200"
              >
                Contact Us
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <div id="contact" ref={footerRevealRef}>
        <div
          aria-hidden="true"
          style={{ height: footerHeight }}
          className="hidden lg:block pointer-events-none"
        />
        <Footer
          footerRef={footerRef}
          revealRef={footerRevealRef}
          onOpenEnquiry={openEnquiry}
          onOpenResume={openResume}
        />
      </div>

      <EnquiryModal
        open={enquiryOpen}
        defaultService={enquiryService}
        onClose={() => setEnquiryOpen(false)}
      />
      <ResumeModal
        open={resumeOpen}
        defaultRole={resumeRole}
        onClose={() => setResumeOpen(false)}
      />
    </MotionConfig>
  );
}
