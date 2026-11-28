"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Compass,
  Layers,
  MessageSquare,
  Target,
  TrendingUp,
  UserCheck,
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

const APPROACH_PILLARS = [
  {
    title: "Why Traditional Appraisals Fail",
    text: "Annual reviews are backward-looking, create anxiety, and fail to drive real-time performance improvement. They measure history, not potential.",
    Icon: AlertCircle,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "Continuous Feedback and Alignment",
    text: "Modern performance systems prioritize ongoing conversations, real-time feedback, and continuous goal alignment over periodic evaluations.",
    Icon: MessageSquare,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Linking Performance to Outcomes",
    text: "Effective performance management connects individual contribution directly to business results, creating clarity and shared purpose across the organization.",
    Icon: Target,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
];

const FRAMEWORK_PILLARS = [
  {
    number: "01",
    title: "Goal Setting and KRA/KPI Alignment",
    text: "Establish clear, measurable goals that cascade from organizational objectives to individual Key Result Areas and Key Performance Indicators.",
    Icon: Target,
  },
  {
    number: "02",
    title: "Performance Measurement and Reviews",
    text: "Structured review cycles with objective measurement criteria, balanced scorecards, and fair assessment methodologies.",
    Icon: BarChart3,
  },
  {
    number: "03",
    title: "Feedback and Coaching Systems",
    text: "Continuous feedback mechanisms, manager coaching protocols, and structured one-on-one conversations that drive improvement.",
    Icon: MessageSquare,
  },
  {
    number: "04",
    title: "Performance Differentiation",
    text: "Fair and transparent systems to identify high performers, address underperformance, and create meaningful differentiation in rewards.",
    Icon: Award,
  },
  {
    number: "05",
    title: "Development and Improvement Plans",
    text: "Structured development planning, performance improvement protocols, and career growth pathways linked to performance outcomes.",
    Icon: ClipboardList,
  },
];

const DESIGN_STEPS = [
  {
    step: "1",
    title: "Business Assessment",
    text: "Understand business context, role requirements, and performance drivers",
  },
  {
    step: "2",
    title: "KRA and KPI Design",
    text: "Define clear, measurable objectives aligned with business goals",
  },
  {
    step: "3",
    title: "Framework Development",
    text: "Build the complete PMS including processes, tools, and guidelines",
  },
  {
    step: "4",
    title: "Manager Enablement",
    text: "Train leaders on feedback, coaching, and performance conversations",
  },
  {
    step: "5",
    title: "Rollout and Governance",
    text: "Implement system with clear governance and continuous improvement",
  },
];

const TARGET_ORGS = [
  {
    title: "Growing Organizations",
    text: "Building foundational performance systems for scale",
    Icon: TrendingUp,
  },
  {
    title: "Performance-Driven Enterprises",
    text: "Optimizing existing systems for greater impact",
    Icon: Activity,
  },
  {
    title: "Leadership Teams",
    text: "Seeking accountability and results alignment",
    Icon: Briefcase,
  },
  {
    title: "Productivity Challenges",
    text: "Addressing performance gaps systematically",
    Icon: Compass,
  },
];

const WHY_VIRTUS = [
  {
    title: "Business-Aligned Performance Systems",
    text: "We design performance frameworks that connect individual contribution directly to organizational goals and business outcomes.",
    Icon: Target,
  },
  {
    title: "Practical, Implementable Frameworks",
    text: "Every system is designed for actual implementation. We deliver tools, processes, and guidance you can operationalize immediately.",
    Icon: CheckCircle2,
  },
  {
    title: "Leadership-Level Engagement",
    text: "We work directly with senior leaders to ensure buy-in, alignment, and effective cascade of performance expectations throughout the organization.",
    Icon: UserCheck,
  },
  {
    title: "Long-Term Performance Focus",
    text: "We help organizations build sustainable performance cultures, not just one-time appraisal systems. Our focus is lasting behavioral change.",
    Icon: Layers,
  },
];

export default function PerformanceManagementClient() {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryService, setEnquiryService] = useState("HR Consulting");
  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeRole, setResumeRole] = useState("");
  const [footerHeight, setFooterHeight] = useState(0);

  const footerRef = useRef<HTMLElement>(null);
  const footerRevealRef = useRef<HTMLDivElement>(null);
  const reducedMotion = Boolean(useReducedMotion());

  const openEnquiry = (service = "HR Consulting") => {
    setEnquiryService(service);
    setEnquiryOpen(true);
  };

  const openResume = (role = "") => {
    setResumeRole(role);
    setResumeOpen(true);
  };

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const updateHeight = () => setFooterHeight(el.offsetHeight);
    updateHeight();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateHeight);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgressIndicator />
      <Navbar onOpenEnquiry={openEnquiry} />

      <main className="relative z-10 bg-white overflow-x-clip">
        {/* Hero Section */}
        <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 px-5 sm:px-8 overflow-hidden bg-gradient-to-b from-[#F5F7FF] via-white to-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[820px] h-[420px] rounded-full bg-brand-primary/10 blur-[110px]"
          />

          <div className="max-w-[1320px] mx-auto relative">
            <Link
              href="/hr-consulting"
              className="inline-flex items-center gap-1.5 text-[0.84375rem] font-semibold text-brand-inkMuted hover:text-brand-primary transition-colors mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to HR Consulting
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: EASE_OUT_QUINT }}
                className="lg:col-span-7"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-brand-primarySoft px-3.5 py-1.5 text-[0.75rem] font-semibold tracking-[0.04em] text-brand-primary uppercase">
                  <Activity className="w-3.5 h-3.5" />
                  HR Consulting
                </span>

                <h1 className="mt-5 font-heading text-4xl sm:text-5xl lg:text-[3.375rem] font-bold tracking-[-0.03em] leading-[1.08] text-brand-ink">
                  Performance Management{" "}
                  <span className="text-brand-primary">Systems</span>
                </h1>

                <p className="mt-5 max-w-2xl text-base sm:text-[1.0625rem] text-brand-inkMuted leading-relaxed">
                  Virtus HR Solutions helps organizations design performance systems that
                  drive accountability, alignment, and sustained results.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <GlowButton
                    type="button"
                    trigger="hover"
                    colors={["#4B4AEF", "#8A89FF"]}
                    onClick={() => openEnquiry("HR Consulting")}
                    className={`group !bg-[#1C1D24] !px-7 !py-3.5 text-[0.9375rem] !font-semibold shadow-pill transition-transform duration-200 ${
                      reducedMotion ? "" : "hover:-translate-y-0.5"
                    }`}
                  >
                    Talk to an HR Consultant
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </GlowButton>

                  <a
                    href="#pms-framework"
                    className="inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-50 text-brand-ink border border-slate-200 px-6 py-3.5 text-[0.9375rem] font-semibold transition-colors duration-200"
                  >
                    Explore PMS Framework
                  </a>
                </div>
              </motion.div>

              {/* Right Visual Card */}
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT_QUINT }}
                className="lg:col-span-5 relative"
              >
                <div className="relative rounded-[28px] bg-white border border-slate-200/80 p-6 sm:p-8 shadow-[0_18px_50px_rgba(22,24,34,0.06)] overflow-hidden">
                  <div className="relative h-[220px] sm:h-[240px] flex items-center justify-center">
                    <DottedIndiaMap />
                    <div className="absolute top-2 right-2">
                      <FloatingHex3D className="w-12 h-12" />
                    </div>
                  </div>

                  <div className="mt-4 pt-5 border-t border-slate-100 grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="font-heading text-xl sm:text-2xl font-bold text-brand-ink">
                        KRA/KPI
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        Goal Alignment
                      </div>
                    </div>
                    <div>
                      <div className="font-heading text-xl sm:text-2xl font-bold text-brand-primary">
                        5
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        Core Pillars
                      </div>
                    </div>
                    <div>
                      <div className="font-heading text-xl sm:text-2xl font-bold text-brand-ink">
                        Continuous
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        Coaching
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Rethinking Performance Management */}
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
                A New Approach
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Rethinking Performance Management
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Performance management is not about annual appraisals. It is a continuous
                system that drives organizational excellence.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {APPROACH_PILLARS.map(({ title, text, Icon, surfaceClass }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className={`rounded-[24px] border p-7 flex flex-col justify-between transition-shadow duration-300 hover:shadow-[0_14px_34px_rgba(22,24,34,0.06)] ${surfaceClass}`}
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-white/90 border border-white flex items-center justify-center shadow-sm">
                      <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                    </div>
                    <h3 className="mt-5 font-heading text-lg font-bold text-brand-ink">
                      {title}
                    </h3>
                    <p className="mt-2 text-[0.90625rem] text-brand-inkMuted leading-relaxed">
                      {text}
                    </p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Performance Management Framework */}
        <section id="pms-framework" className="py-12 sm:py-16 px-5 sm:px-8 bg-brand-surface">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Our Framework
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Performance Management Framework
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                A comprehensive system that integrates goal-setting, measurement,
                feedback, and development.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {FRAMEWORK_PILLARS.map(({ number, title, text, Icon }) => (
                <motion.article
                  key={number}
                  variants={cardItemVariant}
                  className="rounded-[24px] bg-white border border-slate-200/75 p-7 flex flex-col justify-between transition-all duration-300 hover:border-brand-primary/30 hover:shadow-[0_14px_34px_rgba(22,24,34,0.06)]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center">
                        <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                      </div>
                      <span className="font-heading text-sm font-bold text-brand-primary/70">
                        {number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-heading text-xl font-bold text-brand-ink">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-[0.90625rem] text-brand-inkMuted leading-relaxed">
                      {text}
                    </p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* How We Design PMS */}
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
                Our Approach
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                How We Design PMS
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                A structured methodology that delivers practical, implementable
                performance management systems.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5"
            >
              {DESIGN_STEPS.map(({ step, title, text }) => (
                <motion.article
                  key={step}
                  variants={cardItemVariant}
                  className="rounded-[24px] bg-brand-surface border border-slate-200/75 p-6"
                >
                  <div className="w-10 h-10 rounded-full bg-brand-primary text-white font-heading font-bold text-sm flex items-center justify-center">
                    {step}
                  </div>
                  <h3 className="mt-5 font-heading text-lg font-bold text-brand-ink">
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

        {/* Organizations That Benefit */}
        <section className="py-12 sm:py-16 px-5 sm:px-8 bg-brand-surface">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Who This Is For
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Organizations That Benefit
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Performance management consulting for organizations ready to build a
                performance-driven culture.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {TARGET_ORGS.map(({ title, text, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className="rounded-[22px] bg-white border border-slate-200/75 p-6 text-center flex flex-col items-center"
                >
                  <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center">
                    <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-brand-ink">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-[0.875rem] text-brand-inkMuted leading-relaxed">
                    {text}
                  </p>
                </motion.article>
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
                Practical performance systems designed for real organizational impact.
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

        {/* Bottom CTA Banner */}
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
                Build a Performance Culture That Delivers Results
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                Partner with Virtus HR Solutions for performance management systems that
                drive accountability, alignment, and sustained organizational excellence.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <GlowButton
                type="button"
                trigger="hover"
                colors={["#4B4AEF", "#8A89FF"]}
                onClick={() => openEnquiry("HR Consulting")}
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
