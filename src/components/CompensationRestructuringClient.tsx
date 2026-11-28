"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  Compass,
  DollarSign,
  Globe,
  Layers,
  MessageSquare,
  PieChart,
  Rocket,
  Scale,
  TrendingUp,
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

const PHILOSOPHY_PILLARS = [
  {
    title: "Market-Driven Benchmarking",
    text: "Compensation aligned with competitive market positioning and talent market realities.",
    Icon: BarChart3,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "Internal Pay Equity",
    text: "Fair and equitable compensation across roles, grades, and employee demographics.",
    Icon: Scale,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Cost-Effective Design",
    text: "Sustainable compensation structures that balance competitiveness with organizational financial capability.",
    Icon: DollarSign,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
];

const SERVICE_AREAS = [
  {
    title: "Wage Structure Redesign",
    text: "Comprehensive redesign of salary structures, pay bands, and grading frameworks aligned with market competitiveness and internal equity.",
    targetId: "wage-structure",
    Icon: PieChart,
  },
  {
    title: "Grade Architecture Design",
    text: "Development of role-based grading systems, grade definitions, and career progression frameworks.",
    targetId: "job-grading",
    Icon: Layers,
  },
  {
    title: "Salary Benchmarking & Analysis",
    text: "Market benchmarking, competitive positioning analysis, and salary range development aligned with labor market data.",
    targetId: "market-benchmarking",
    Icon: BarChart3,
  },
];

const FULL_SPECTRUM_COMPENSATION = [
  {
    id: "wage-structure",
    title: "Wage Structure & Salary Architecture Design",
    description:
      "Comprehensive redesign of salary structures including pay band development, grade-wise salary ranges, pay progression frameworks, and CTC component optimization.",
    deliverables: [
      "Salary structure design and pay band development",
      "Grade-wise minimum, midpoint, and maximum salary ranges",
      "Pay progression and increment frameworks",
      "CTC component breakup and optimization",
      "Overlap analysis and salary compression resolution",
      "Implementation roadmap and transition planning",
    ],
    outcome:
      "Market-competitive salary structures, clear pay progression pathways, reduced salary compression, and transparent compensation architecture.",
    Icon: PieChart,
  },
  {
    id: "job-grading",
    title: "Job Grading & Role Architecture",
    description:
      "Job evaluation, role-based grading, grade definition development, and career progression framework design for consistent grade assignment and role positioning.",
    deliverables: [
      "Job evaluation and role assessment",
      "Grade level definition and framework",
      "Role-to-grade mapping and alignment",
      "Career progression and advancement pathways",
      "Grade-wise responsibility and accountability definition",
      "Role archetype and position architecture",
    ],
    outcome:
      "Clear role hierarchy, consistent grading across organization, transparent career progression, and aligned role-compensation mapping.",
    Icon: Layers,
  },
  {
    id: "market-benchmarking",
    title: "Market Benchmarking & Competitive Analysis",
    description:
      "Comprehensive salary benchmarking against external market data, competitive positioning analysis, and salary range development aligned with industry standards and talent market conditions.",
    deliverables: [
      "Market benchmarking and salary comparison analysis",
      "Competitive positioning and quartile analysis",
      "Industry and peer comparison benchmarks",
      "Salary range development (P25, P50, P75)",
      "Cost-of-living adjustments and geographic variations",
      "Market intelligence and trend analysis",
    ],
    outcome:
      "Market-competitive positioning, data-driven salary decisions, clear competitive advantage understanding, and justified compensation investment.",
    Icon: BarChart3,
  },
  {
    id: "pay-equity",
    title: "Pay Equity & Internal Equity Analysis",
    description:
      "Systematic pay equity analysis, identification of internal equity issues, demographic pay gap assessment, and equity remediation planning.",
    deliverables: [
      "Pay equity audit and analysis",
      "Internal consistency and fairness assessment",
      "Demographic pay gap analysis",
      "Anomaly identification and remediation",
      "Gender and diversity pay equity assurance",
      "Pay equity reporting and documentation",
    ],
    outcome:
      "Pay equity assurance, reduced legal risk, fair compensation across demographics, enhanced organizational credibility, and employee trust.",
    Icon: Scale,
  },
  {
    id: "compensation-comms",
    title: "Compensation Communications & Change Management",
    description:
      "Comprehensive change management for restructuring implementation, employee communication strategies, FAQ development, and transition support.",
    deliverables: [
      "Restructuring communication strategy",
      "Employee communication and awareness materials",
      "Town halls and information sessions",
      "FAQ and grievance redressal mechanisms",
      "Transition support and employee counseling",
      "Manager briefing and training",
    ],
    outcome:
      "Smooth transition to new structure, employee understanding and acceptance, reduced uncertainty, managed change, and positive organizational communication.",
    Icon: MessageSquare,
  },
  {
    id: "compensation-analytics",
    title: "Compensation Data & Analytics",
    description:
      "Compensation analytics, salary spread analysis, cost modeling, ROI analysis, and ongoing compensation monitoring and reporting.",
    deliverables: [
      "Compensation data analysis and reporting",
      "Salary spread and distribution analysis",
      "Cost modeling and budget impact analysis",
      "ROI and payback period calculations",
      "Ongoing compensation monitoring dashboards",
      "Annual market updates and trend analysis",
    ],
    outcome:
      "Data-driven compensation decisions, clear cost understanding, performance tracking, continuous optimization, and strategic compensation management.",
    Icon: Activity,
  },
];

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Assess & Design",
    text: "Analyze current structure and design new architecture",
  },
  {
    step: "2",
    title: "Benchmark & Analyze",
    text: "Market benchmarking and competitive positioning analysis",
  },
  {
    step: "3",
    title: "Plan & Communicate",
    text: "Implementation planning and stakeholder communication",
  },
  {
    step: "4",
    title: "Deploy & Monitor",
    text: "Execute implementation and monitor effectiveness",
  },
];

const ORGANIZATIONS_SERVED = [
  {
    title: "Growing SMEs",
    text: "Building first competitive structures",
    Icon: TrendingUp,
  },
  {
    title: "High-Growth Companies",
    text: "Scaling compensation with rapid growth",
    Icon: Rocket,
  },
  {
    title: "Large Enterprises",
    text: "Optimizing complex multi-level structures",
    Icon: Building2,
  },
  {
    title: "Global Companies",
    text: "Managing India compensation competitiveness",
    Icon: Globe,
  },
];

const WHY_VIRTUS = [
  {
    title: "26+ Years Compensation Expertise",
    text: "Deep experience in wage restructuring, benchmarking, and compensation design across sectors.",
    Icon: Award,
  },
  {
    title: "Market Data Access",
    text: "Access to comprehensive salary benchmarking databases and market intelligence.",
    Icon: BarChart3,
  },
  {
    title: "Analytics Capability",
    text: "Advanced compensation analytics and data-driven analysis for optimization.",
    Icon: Activity,
  },
  {
    title: "Cross-Industry Experience",
    text: "Proven success restructuring across Manufacturing, IT, Services, BFSI, and other sectors.",
    Icon: Building2,
  },
  {
    title: "Change Management Excellence",
    text: "Structured change management ensuring smooth restructuring implementation and adoption.",
    Icon: Compass,
  },
  {
    title: "End-to-End Support",
    text: "From design through implementation, deployment, and ongoing optimization.",
    Icon: CheckCircle2,
  },
];

export default function CompensationRestructuringClient() {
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
                  <PieChart className="w-3.5 h-3.5" />
                  Compensation Restructuring
                </span>

                <h1 className="mt-5 font-heading text-4xl sm:text-5xl lg:text-[3.375rem] font-bold tracking-[-0.03em] leading-[1.08] text-brand-ink">
                  Market-Competitive{" "}
                  <span className="text-brand-primary">Salary Architecture</span>
                </h1>

                <p className="mt-5 max-w-2xl text-base sm:text-[1.0625rem] text-brand-inkMuted leading-relaxed">
                  Virtus HR Solutions redesigns compensation structures through
                  comprehensive wage structure redesign, grade architecture development,
                  and salary benchmarking — creating competitive, equitable, and
                  sustainable compensation frameworks aligned with market realities and
                  organizational capability.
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
                    Discuss Compensation Restructuring
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </GlowButton>

                  <a
                    href="#full-spectrum-compensation"
                    className="inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-50 text-brand-ink border border-slate-200 px-6 py-3.5 text-[0.9375rem] font-semibold transition-colors duration-200"
                  >
                    Explore Services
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
                        26+ Yrs
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        Expertise
                      </div>
                    </div>
                    <div>
                      <div className="font-heading text-xl sm:text-2xl font-bold text-brand-primary">
                        6
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        Core Services
                      </div>
                    </div>
                    <div>
                      <div className="font-heading text-xl sm:text-2xl font-bold text-brand-ink">
                        P25–P75
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        Benchmarking
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Compensation Restructuring Philosophy */}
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
                Compensation Restructuring Philosophy
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We design compensation structures that are competitive externally,
                equitable internally, and sustainable organizationally.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {PHILOSOPHY_PILLARS.map(({ title, text, Icon, surfaceClass }) => (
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

        {/* Service Areas */}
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
                Service Areas
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Compensation Restructuring Services
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Comprehensive redesign of compensation architecture and salary
                frameworks.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {SERVICE_AREAS.map(({ title, text, targetId, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className="rounded-[24px] bg-white border border-slate-200/75 p-7 flex flex-col justify-between transition-all duration-300 hover:border-brand-primary/30 hover:shadow-[0_14px_34px_rgba(22,24,34,0.06)]"
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center">
                      <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                    </div>
                    <h3 className="mt-5 font-heading text-xl font-bold text-brand-ink">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-[0.90625rem] text-brand-inkMuted leading-relaxed">
                      {text}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <a
                      href={`#${targetId}`}
                      className="inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-brand-primary hover:gap-2.5 transition-all duration-200"
                    >
                      Learn More
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Full-Spectrum Services */}
        <section id="full-spectrum-compensation" className="py-14 sm:py-20 px-5 sm:px-8 bg-white">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Full-Spectrum Services
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Comprehensive Compensation Restructuring Services
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Strategic redesign and implementation of competitive, equitable, and
                sustainable compensation architectures — from wage structure redesign
                through full restructuring deployment and employee communication.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {FULL_SPECTRUM_COMPENSATION.map(
                ({ id, title, description, deliverables, outcome, Icon }) => (
                  <motion.article
                    key={id}
                    id={id}
                    variants={cardItemVariant}
                    className="scroll-mt-24 rounded-[26px] bg-brand-surface border border-slate-200/75 p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:bg-white hover:border-brand-primary/30 hover:shadow-[0_16px_40px_rgba(22,24,34,0.06)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-brand-primarySoft flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                        </div>
                        <button
                          type="button"
                          onClick={() => openEnquiry("HR Consulting")}
                          className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200/80 px-3.5 py-1.5 text-[0.75rem] font-semibold text-brand-ink hover:border-brand-primary hover:text-brand-primary transition-colors"
                        >
                          Enquire
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h3 className="mt-5 font-heading text-xl sm:text-[1.3125rem] font-bold text-brand-ink">
                        {title}
                      </h3>
                      <p className="mt-2.5 text-[0.90625rem] text-brand-inkMuted leading-relaxed">
                        {description}
                      </p>

                      <div className="mt-6">
                        <h4 className="text-[0.75rem] font-semibold uppercase tracking-[0.07em] text-brand-ink/75">
                          Key Deliverables
                        </h4>
                        <ul className="mt-3 space-y-2">
                          {deliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-[0.875rem] text-brand-ink/85 leading-snug"
                            >
                              <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-6 rounded-2xl bg-white border border-slate-200/75 p-4">
                      <span className="text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-brand-primary">
                        Business Outcome
                      </span>
                      <p className="mt-1 text-[0.84375rem] text-brand-inkMuted leading-relaxed">
                        {outcome}
                      </p>
                    </div>
                  </motion.article>
                )
              )}
            </motion.div>

            {/* Callout */}
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-10 rounded-[26px] bg-gradient-to-r from-[#EEF0FF] via-[#F7F8FF] to-[#EEF0FF] border border-indigo-200/70 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="max-w-3xl">
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-brand-ink">
                  Need a Compensation Restructuring?
                </h3>
                <p className="mt-2.5 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                  Whether you&apos;re addressing pay compression, aligning with market
                  competition, implementing cost optimization, or restructuring for
                  equity and fairness, Virtus HR Solutions delivers comprehensive
                  compensation restructuring tailored to your organizational context. We
                  combine strategic design with practical implementation to create
                  compensation architectures that are competitive, equitable, and
                  sustainable.
                </p>
              </div>
              <div className="shrink-0">
                <GlowButton
                  type="button"
                  trigger="hover"
                  colors={["#4B4AEF", "#8A89FF"]}
                  onClick={() => openEnquiry("HR Consulting")}
                  className="!bg-[#1C1D24] !px-6 !py-3.5 text-[0.875rem] !font-semibold shadow-pill"
                >
                  Discuss Restructuring Strategy
                  <ArrowRight className="w-4 h-4" />
                </GlowButton>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Restructuring Implementation Model */}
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
                Our Process
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Restructuring Implementation Model
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                A structured approach to designing and implementing competitive
                compensation architectures.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {PROCESS_STEPS.map(({ step, title, text }) => (
                <motion.article
                  key={step}
                  variants={cardItemVariant}
                  className="rounded-[24px] bg-white border border-slate-200/75 p-7"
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

        {/* Organizations at Every Stage */}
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
                Who We Serve
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Organizations at Every Stage
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                From startups establishing first structures to enterprises optimizing
                complex architectures.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {ORGANIZATIONS_SERVED.map(({ title, text, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className="rounded-[22px] bg-brand-surface border border-slate-200/75 p-6 text-center flex flex-col items-center"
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

        {/* Why Virtus HR for Compensation Restructuring */}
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
                Why Choose Us
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Why Virtus HR for Compensation Restructuring
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Proven methodology, market expertise, and change management capability.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {WHY_VIRTUS.map(({ title, text, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className="flex items-start gap-4 rounded-[22px] bg-white border border-slate-200/75 p-6"
                >
                  <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-bold text-brand-ink">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-[0.875rem] text-brand-inkMuted leading-relaxed">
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
                Redesign Your Compensation Architecture
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                Partner with Virtus HR Solutions for comprehensive compensation
                restructuring that aligns your wage structures with market realities,
                ensures internal equity, and drives organizational competitiveness.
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
                Discuss Restructuring Options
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
