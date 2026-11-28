"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  CreditCard,
  FileText,
  Globe,
  GraduationCap,
  Handshake,
  Home,
  Layers,
  Lock,
  Network,
  PieChart,
  ShieldCheck,
  Sparkles,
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
    title: "Advisory-First Approach",
    text: "Strategic guidance rooted in deep HR expertise and business understanding.",
    Icon: Compass,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "Practical Frameworks",
    text: "Implementable solutions designed for real-world business environments.",
    Icon: Layers,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Business-Aligned Strategy",
    text: "HR solutions that directly support your business objectives and growth.",
    Icon: Target,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
  {
    title: "Long-Term Partnership",
    text: "Committed relationships that evolve with your organizational needs.",
    Icon: Handshake,
    surfaceClass: "bg-[#F3EEFE] border-[#E1D6FB]/75",
  },
];

const CONSULTING_AREAS = [
  {
    id: "hr-strategy",
    title: "HR Strategy and Advisory",
    text: "Strategic HR planning aligned with business goals. Workforce planning, talent strategy, and organizational transformation advisory.",
    service: "HR Consulting",
    targetId: "org-design",
    Icon: Compass,
  },
  {
    id: "area-org-design",
    title: "Organizational Design",
    text: "Structure optimization, role clarity, reporting relationships, and organizational effectiveness frameworks.",
    service: "Organizational Design & ESOP",
    targetId: "org-design",
    Icon: Network,
  },
  {
    id: "area-performance",
    title: "Performance Management",
    text: "Performance frameworks, goal-setting systems, evaluation processes, and performance improvement strategies.",
    service: "HR Consulting",
    targetId: "performance-management",
    Icon: Activity,
  },
  {
    id: "area-policy",
    title: "Policy and Compliance Advisory",
    text: "HR policy development, compliance frameworks, statutory alignment, and best practice implementation.",
    service: "Policy & Compliance",
    targetId: "policy-compliance",
    Icon: ShieldCheck,
  },
  {
    id: "employee-lifecycle",
    title: "Employee Lifecycle Consulting",
    text: "End-to-end employee experience design from onboarding to exit, engagement strategies, and retention frameworks.",
    service: "HR Consulting",
    targetId: "training-learning",
    Icon: Users,
  },
];

const AREA_ROUTES: Record<string, string> = {
  "hr-strategy": "/hr-strategy-advisory",
  "area-org-design": "/organizational-design",
  "area-performance": "/performance-management",
  "area-policy": "/policy-compliance-advisory",
  "employee-lifecycle": "/employee-lifecycle-consulting",
};

const FULL_SPECTRUM_SERVICES = [
  {
    id: "org-design",
    title: "Organizational Design & HR Transformation",
    description:
      "Redesigning organizational structures, HR operating models, and reporting frameworks to support business evolution, M&A integration, and scalable growth.",
    deliverables: [
      "Organization structure design and optimization",
      "HR operating model transformation",
      "Reporting hierarchy and span-of-control frameworks",
      "Role clarity, accountability matrices, and RACI models",
      "Change management and transition planning",
    ],
    outcome:
      "Enhanced organizational agility, reduced decision-making complexity, and HR structures aligned with strategic growth objectives.",
    service: "Organizational Design & ESOP",
    Icon: Network,
  },
  {
    id: "performance-management",
    title: "Performance Management Systems",
    description:
      "Designing KRA/KPI frameworks, appraisal processes, and performance tracking systems that create accountability, transparency, and direct alignment with business outcomes.",
    deliverables: [
      "KRA and KPI framework design",
      "Goal-setting cascading methodologies",
      "Annual appraisal cycle design and implementation",
      "Performance improvement plan (PIP) frameworks",
      "Manager training on performance evaluation",
    ],
    outcome:
      "Measurable performance improvements, clear line-of-sight from individual goals to organizational strategy, and objective evaluation frameworks.",
    service: "HR Consulting",
    Icon: Activity,
  },
  {
    id: "policy-compliance",
    title: "Policy Frameworks & Compliance Advisory",
    description:
      "Developing employment policies, HR handbooks, and standing orders aligned with statutory compliance, labour law requirements, and organizational governance standards across India.",
    deliverables: [
      "Employment policy manuals and HR handbooks",
      "Standing orders drafting and certification support",
      "Code of conduct and grievance frameworks",
      "POSH compliance policies and IC structuring",
      "State-specific labour law compliance advisory",
    ],
    outcome:
      "Reduced legal exposure, regulatory compliance readiness, and standardized people practices that protect both employees and the organization.",
    service: "Policy & Compliance",
    Icon: FileText,
  },
  {
    id: "training-learning",
    title: "Training & Learning Solutions",
    description:
      "Competency-based learning frameworks, behavioural development programmes, capability-building initiatives, and structured training calendars that drive workforce readiness and performance excellence.",
    deliverables: [
      "Competency framework and learning needs analysis",
      "Annual learning and development calendars",
      "Behavioural and functional training programmes",
      "Onboarding and induction frameworks",
      "Training effectiveness measurement systems",
    ],
    outcome:
      "Accelerated skill development, higher employee readiness, enhanced productivity, and sustainable capability-building aligned with organizational needs.",
    service: "HR Consulting",
    Icon: GraduationCap,
  },
  {
    id: "leadership-coaching",
    title: "Leadership Development & Coaching",
    description:
      "Leadership development journeys, manager effectiveness programmes, executive coaching engagements, succession readiness planning, and high-potential talent acceleration initiatives.",
    deliverables: [
      "Leadership competency frameworks",
      "Manager effectiveness and first-time manager programmes",
      "Executive coaching and leadership transitions",
      "Succession planning and talent pipeline development",
      "360-degree feedback and leadership assessments",
    ],
    outcome:
      "Stronger leadership bench strength, improved managerial effectiveness, reduced attrition in critical roles, and leadership continuity.",
    service: "HR Consulting",
    Icon: Award,
  },
  {
    id: "compensation-restructuring",
    title: "Compensation Restructuring",
    description:
      "Redesigning salary structures, grading frameworks, and pay architectures to ensure internal equity, external competitiveness, statutory compliance, and sustainable cost management.",
    deliverables: [
      "Salary structure design and grading frameworks",
      "CTC component breakup and optimization",
      "Market benchmarking and compensation analytics",
      "Statutory compliance structuring (PF, Gratuity, Bonus)",
      "Salary progression and increment frameworks",
    ],
    outcome:
      "Pay equity, cost-effective compensation models, market alignment, and transparent salary administration that supports talent retention.",
    service: "HR Consulting",
    Icon: PieChart,
  },
  {
    id: "total-rewards",
    title: "Total Rewards Design",
    description:
      "Creating comprehensive reward strategies encompassing compensation, benefits, recognition, incentives, and non-monetary rewards designed to attract, retain, and motivate high-performing talent.",
    deliverables: [
      "Total rewards philosophy and strategy design",
      "Variable pay and incentive plan structuring",
      "Benefits benchmarking and optimization",
      "Recognition and retention programme frameworks",
      "Employee value proposition (EVP) articulation",
    ],
    outcome:
      "Enhanced talent attraction and retention, differentiated employer brand, and a holistic reward ecosystem that drives performance and engagement.",
    service: "HR Consulting",
    Icon: Sparkles,
  },
  {
    id: "esop-design",
    title: "ESOP Design & Advisory",
    description:
      "Structuring Employee Stock Ownership Plans, vesting schedules, governance frameworks, valuation support, regulatory compliance, and employee communication strategies for growing and funded organizations.",
    deliverables: [
      "ESOP scheme design and eligibility frameworks",
      "Vesting schedules and grant mechanisms",
      "Governance structures and board approval support",
      "Regulatory compliance and documentation",
      "Employee communication and ESOP awareness programmes",
    ],
    outcome:
      "Long-term talent retention, ownership mindset creation, competitive advantage in talent markets, and alignment of employee interests with business success.",
    service: "Organizational Design & ESOP",
    Icon: TrendingUp,
  },
  {
    id: "hr-tech",
    title: "HR Technology & Automation Advisory",
    description:
      "HRMS evaluation, technology vendor selection, process automation, HR analytics enablement, workflow optimization, and digital transformation roadmapping to modernize people operations.",
    deliverables: [
      "HRMS and technology platform evaluation",
      "Vendor selection, RFP support, and implementation planning",
      "Process automation and workflow redesign",
      "HR analytics dashboards and reporting frameworks",
      "Change management for technology adoption",
    ],
    outcome:
      "Operational efficiency, data-driven decision-making, reduced manual intervention, enhanced employee experience, and scalable HR infrastructure.",
    service: "HR Consulting",
    Icon: Cpu,
  },
  {
    id: "payroll-compliance",
    title: "Payroll cum Compliance Outsourcing",
    description:
      "End-to-end payroll processing, statutory compliance management, PF, ESI, PT, TDS administration, labour law adherence, and multi-location payroll support with accuracy and confidentiality.",
    deliverables: [
      "Monthly payroll processing and salary disbursement",
      "Statutory compliance (PF, ESI, PT, LWF, Professional Tax)",
      "TDS computation, Form 16 generation, and IT support",
      "Multi-location payroll coordination",
      "Labour law compliance tracking and audit readiness",
    ],
    outcome:
      "Reduced compliance risk, timely and accurate payroll, freedom from statutory liabilities, and the ability to focus leadership bandwidth on strategic priorities.",
    service: "Policy & Compliance",
    Icon: CreditCard,
  },
];

const ENGAGEMENT_STEPS = [
  {
    step: "1",
    title: "Diagnose and Assess",
    text: "Understand current state, challenges, and opportunities",
  },
  {
    step: "2",
    title: "Design and Align",
    text: "Create tailored solutions aligned with business goals",
  },
  {
    step: "3",
    title: "Implement and Enable",
    text: "Execute frameworks with hands-on support and training",
  },
  {
    step: "4",
    title: "Review and Improve",
    text: "Monitor outcomes and refine for continuous improvement",
  },
];

const CLIENT_SEGMENTS = [
  {
    title: "SMEs",
    text: "Building HR foundations for sustainable growth",
    Icon: Home,
  },
  {
    title: "Growing Enterprises",
    text: "Scaling HR systems with rapid expansion",
    Icon: TrendingUp,
  },
  {
    title: "Large Organizations",
    text: "Optimizing complex HR structures and processes",
    Icon: Building2,
  },
  {
    title: "Multi-Location Teams",
    text: "Standardizing HR across distributed operations",
    Icon: Globe,
  },
];

const WHY_VIRTUS = [
  {
    title: "Three Decades of HR Expertise",
    text: "Over 30 years of combined experience in HR strategy, operations, and organizational development.",
    Icon: BookOpen,
  },
  {
    title: "Pan-India Advisory Reach",
    text: "Supporting organizations across multiple locations with consistent, high-quality HR advisory.",
    Icon: Globe,
  },
  {
    title: "Industry-Agnostic Experience",
    text: "Proven success across manufacturing, IT, services, healthcare, retail, and other sectors.",
    Icon: Building2,
  },
  {
    title: "Practical Consulting, Not Theory",
    text: "Real-world solutions designed for implementation, not academic concepts disconnected from reality.",
    Icon: CheckCircle2,
  },
  {
    title: "Leadership-Level Engagement",
    text: "Direct access to senior HR consultants who understand business leadership challenges.",
    Icon: UserCheck,
  },
  {
    title: "Confidentiality and Trust",
    text: "Complete discretion, ethical practices, and trusted advisory relationships with every client.",
    Icon: Lock,
  },
];

export default function HrConsultingClient() {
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

          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_OUT_QUINT }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-primarySoft px-3.5 py-1.5 text-[0.75rem] font-semibold tracking-[0.04em] text-brand-primary uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                HR Consulting
              </span>

              <h1 className="mt-5 font-heading text-4xl sm:text-5xl lg:text-[3.375rem] font-bold tracking-[-0.03em] leading-[1.08] text-brand-ink">
                Strategic HR Consulting for{" "}
                <span className="text-brand-primary">Growing Organizations</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base sm:text-[1.0625rem] text-brand-inkMuted leading-relaxed">
                Virtus HR Solutions partners with organizations to design, strengthen,
                and evolve their people systems for sustainable business growth.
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
                  href="#full-spectrum"
                  className="inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-50 text-brand-ink border border-slate-200 px-6 py-3.5 text-[0.9375rem] font-semibold transition-colors duration-200"
                >
                  Explore Consulting Areas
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
                      30+ Yrs
                    </div>
                    <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                      HR Expertise
                    </div>
                  </div>
                  <div>
                    <div className="font-heading text-xl sm:text-2xl font-bold text-brand-primary">
                      10
                    </div>
                    <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                      Core Practices
                    </div>
                  </div>
                  <div>
                    <div className="font-heading text-xl sm:text-2xl font-bold text-brand-ink">
                      Pan-India
                    </div>
                    <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                      Advisory Reach
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Our Approach */}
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
                What HR Consulting Means at Virtus HR
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We bring practical expertise, business-aligned strategies, and a long-term
                partnership mindset to every engagement.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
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

        {/* Consulting Areas */}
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
                Consulting Areas
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                HR Consulting Services
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Comprehensive consulting across the full spectrum of HR functions and
                organizational needs.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {CONSULTING_AREAS.map(({ id, title, text, targetId, Icon }) => (
                <motion.article
                  key={title}
                  id={id}
                  variants={cardItemVariant}
                  className="scroll-mt-24 rounded-[24px] bg-white border border-slate-200/75 p-7 flex flex-col justify-between transition-all duration-300 hover:border-brand-primary/30 hover:shadow-[0_14px_34px_rgba(22,24,34,0.06)]"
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
                    {AREA_ROUTES[id] ? (
                      <Link
                        href={AREA_ROUTES[id]}
                        className="inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-brand-primary hover:gap-2.5 transition-all duration-200"
                      >
                        Learn More
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    ) : (
                      <a
                        href={`#${targetId}`}
                        className="inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-brand-primary hover:gap-2.5 transition-all duration-200"
                      >
                        Learn More
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Full Spectrum Consulting */}
        <section id="full-spectrum" className="py-14 sm:py-20 px-5 sm:px-8 bg-white">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Full Spectrum Consulting
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Comprehensive HR Consulting Services
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Strategic advisory and execution support across the complete HR value
                chain—from organizational design to compliance management.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {FULL_SPECTRUM_SERVICES.map(
                ({ id, title, description, deliverables, outcome, service, Icon }) => (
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
                          onClick={() => openEnquiry(service)}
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

            {/* Tailored Consulting Callout */}
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-10 rounded-[26px] bg-gradient-to-r from-[#EEF0FF] via-[#F7F8FF] to-[#EEF0FF] border border-indigo-200/70 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="max-w-3xl">
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-brand-ink">
                  Need a Tailored HR Consulting Solution?
                </h3>
                <p className="mt-2.5 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                  Not every HR challenge fits a standard framework. Whether you&apos;re
                  managing organizational restructuring, navigating compliance complexity,
                  or building capabilities for scale, Virtus HR Solutions offers
                  customized consulting engagements designed around your specific needs. We
                  work with you to diagnose challenges, design solutions, and deliver
                  measurable outcomes—with the agility and expertise your organization
                  demands.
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
                  Discuss Your HR Consulting Needs
                  <ArrowRight className="w-4 h-4" />
                </GlowButton>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Consulting Engagement Model */}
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
                Consulting Engagement Model
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                A structured approach that delivers measurable results and lasting
                organizational impact.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {ENGAGEMENT_STEPS.map(({ step, title, text }) => (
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

        {/* Who We Work With */}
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
                Our Clients
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Who We Work With
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We partner with organizations at every stage of growth across diverse
                industries.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {CLIENT_SEGMENTS.map(({ title, text, Icon }) => (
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

        {/* Why Virtus HR Solutions */}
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
                Why Virtus HR Solutions
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Deep expertise, proven methodologies, and a commitment to your success.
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
                Let Us Strengthen Your HR Foundation
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                Partner with Virtus HR Solutions for strategic HR consulting that delivers
                practical, business-aligned solutions.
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
