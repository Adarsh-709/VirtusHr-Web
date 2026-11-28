"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Globe,
  Layers,
  Monitor,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingUp,
  Truck,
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

const WHAT_IS_RPO = [
  {
    title: "Scalable Recruitment Solutions",
    text: "Flexible recruitment support that scales up or down based on your hiring volume and business needs.",
    Icon: Activity,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "Dedicated Recruitment Team",
    text: "A specialized team focused exclusively on your recruitment requirements and organizational culture.",
    Icon: Users,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Improved Hiring Efficiency",
    text: "Reduced time-to-hire, better quality candidates, and lower cost-per-hire through optimized processes.",
    Icon: TrendingUp,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
];

const RPO_MODELS = [
  {
    title: "Full-Cycle RPO",
    text: "Complete management of your entire recruitment function from requisition to onboarding. We handle all aspects of hiring across all departments and levels, functioning as your dedicated recruitment department.",
    Icon: Globe,
  },
  {
    title: "Project-Based RPO",
    text: "Targeted recruitment support for specific projects, new facility launches, or expansion initiatives. Ideal for time-bound hiring needs with defined scope and deliverables.",
    Icon: BookOpen,
  },
  {
    title: "High-Volume Hiring",
    text: "Specialized support for mass recruitment drives requiring rapid hiring of large numbers of candidates. Structured processes for screening, assessment, and onboarding at scale.",
    Icon: Users,
  },
  {
    title: "Specialized Talent Acquisition",
    text: "Executive search and niche skill recruitment for hard-to-fill positions. Focused sourcing strategies for leadership roles and specialized technical positions.",
    Icon: Star,
  },
];

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Discovery & Planning",
    text: "Understanding your hiring needs, culture, and strategic objectives",
  },
  {
    step: "2",
    title: "Process Design",
    text: "Creating customized recruitment workflows and quality standards",
  },
  {
    step: "3",
    title: "Team Deployment",
    text: "Dedicated recruiters integrated with your hiring processes",
  },
  {
    step: "4",
    title: "Execution",
    text: "Active sourcing, screening, and candidate delivery",
  },
  {
    step: "5",
    title: "Reporting & Optimization",
    text: "Regular metrics, insights, and continuous improvement",
  },
];

const RPO_BENEFITS = [
  {
    title: "Cost Efficiency",
    text: "Reduced cost-per-hire through optimized processes and economies of scale.",
    Icon: DollarSign,
  },
  {
    title: "Faster Time-to-Hire",
    text: "Streamlined processes and dedicated resources accelerate hiring timelines.",
    Icon: Clock,
  },
  {
    title: "Improved Quality of Hire",
    text: "Better candidate fit through structured assessment and industry expertise.",
    Icon: Star,
  },
  {
    title: "Scalability & Flexibility",
    text: "Easily scale recruitment efforts up or down based on business demands.",
    Icon: Activity,
  },
  {
    title: "Access to Best Practices",
    text: "Leverage recruitment expertise and industry-leading methodologies.",
    Icon: Box,
  },
  {
    title: "Data-Driven Insights",
    text: "Regular reporting and analytics for informed hiring decisions.",
    Icon: Calendar,
  },
];

const INDUSTRIES_SERVED = [
  { title: "Manufacturing", Icon: Building2 },
  { title: "IT & Technology", Icon: Monitor },
  { title: "Healthcare", Icon: Activity },
  { title: "Logistics", Icon: Truck },
  { title: "Retail", Icon: ShoppingBag },
  { title: "Corporate Services", Icon: Briefcase },
];

const WHY_VIRTUS = [
  {
    title: "Experienced RPO Team",
    text: "Dedicated recruitment professionals with deep expertise in talent acquisition and process optimization.",
    Icon: Users,
  },
  {
    title: "Customized Solutions",
    text: "Tailored RPO models designed specifically for your organization, culture, and hiring challenges.",
    Icon: Layers,
  },
  {
    title: "Technology-Enabled",
    text: "Modern recruitment tools and applicant tracking systems for efficiency and transparency.",
    Icon: Calendar,
  },
  {
    title: "Quality Focus",
    text: "Commitment to delivering candidates who match your requirements and organizational values.",
    Icon: CheckCircle2,
  },
];

export default function RpoServicesClient() {
  const reducedMotion = Boolean(useReducedMotion());

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryService, setEnquiryService] = useState("RPO Services");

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

  const openEnquiry = (service = "RPO Services") => {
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
              Recruitment Process Outsourcing Services
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_QUINT }}
              className="mt-6 max-w-2xl mx-auto text-[0.96875rem] sm:text-[1.0625rem] leading-[1.68] text-brand-inkMuted"
            >
              Virtus HR Solutions delivers comprehensive RPO services that scale with
              your hiring needs, acting as a strategic extension of your HR team.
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
                onClick={() => openEnquiry("RPO Services")}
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

        {/* Service Overview: What is RPO */}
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
                What is RPO
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Recruitment Process Outsourcing is a strategic partnership where we
                manage part or all of your recruitment function, delivering quality
                hires at scale.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {WHAT_IS_RPO.map(({ title, text, Icon, surfaceClass }) => (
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

        {/* RPO Models: RPO Services Covered */}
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
                RPO Models
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] text-brand-ink">
                RPO Services Covered
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Flexible engagement models designed to meet your specific recruitment
                challenges.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {RPO_MODELS.map(({ title, text, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className="rounded-[26px] bg-white border border-slate-200/75 p-7 sm:p-8 shadow-sm"
                >
                  <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center">
                    <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                  </div>
                  <h3 className="mt-5 font-heading text-[1.375rem] font-bold tracking-[-0.02em] text-brand-ink">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-[0.9375rem] leading-[1.68] text-brand-inkMuted">
                    {text}
                  </p>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Our Process: How RPO Works */}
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
                Our Process
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                How RPO Works
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                A structured, transparent process that integrates seamlessly with your
                organization.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5"
            >
              {PROCESS_STEPS.map(({ step, title, text }) => (
                <motion.article
                  key={step}
                  variants={cardItemVariant}
                  className="rounded-[22px] bg-brand-surface border border-slate-200/75 p-6 flex flex-col"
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

        {/* Benefits of RPO */}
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
                Benefits
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] text-brand-ink">
                Benefits of RPO
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Strategic advantages that transform your recruitment function and
                business outcomes.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {RPO_BENEFITS.map(({ title, text, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className="rounded-[24px] bg-white border border-slate-200/75 p-7 shadow-sm"
                >
                  <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center">
                    <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                  </div>
                  <h3 className="mt-5 font-heading text-lg font-bold text-brand-ink">
                    {title}
                  </h3>
                  <p className="mt-2 text-[0.90625rem] text-brand-inkMuted leading-relaxed">
                    {text}
                  </p>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Industries We Serve */}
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
                Industries We Serve
              </h2>
              <p className="mt-3.5 max-w-xl mx-auto text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                RPO expertise across diverse sectors with industry-specific recruitment
                knowledge.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
            >
              {INDUSTRIES_SERVED.map(({ title, Icon }) => (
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
                We bring recruitment expertise, technology, and commitment to every
                RPO engagement.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {WHY_VIRTUS.map(({ title, text, Icon }) => (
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
                Scale Your Recruitment with Confidence
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                Partner with Virtus HR Solutions for RPO services that deliver quality
                hires, reduce costs, and accelerate your growth.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <GlowButton
                type="button"
                trigger="hover"
                colors={["#4B4AEF", "#8A89FF"]}
                onClick={() => openEnquiry("RPO Services")}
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
