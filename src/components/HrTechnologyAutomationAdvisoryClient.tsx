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
  Cpu,
  Globe,
  Layers,
  Link2,
  Rocket,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Workflow,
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
    title: "Strategic Technology Selection",
    text: "Rigorous HRMS evaluation aligned with business needs, scalability, and integration requirements.",
    Icon: Compass,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "End-to-End Implementation",
    text: "Comprehensive deployment, configuration, data migration, testing, and change management.",
    Icon: Settings,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Data-Driven HR Operations",
    text: "Analytics, dashboards, and reporting that enable evidence-based decision-making.",
    Icon: BarChart3,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
];

const SERVICE_AREAS = [
  {
    title: "HRMS Selection & Vendor Evaluation",
    text: "Comprehensive needs assessment, RFP development, vendor shortlisting, demo facilitation, and final HRMS platform selection.",
    targetId: "hrms-selection",
    Icon: Compass,
  },
  {
    title: "HRMS Implementation & Deployment",
    text: "End-to-end implementation including system configuration, data migration, integration, testing, training, and go-live support.",
    targetId: "hrms-implementation",
    Icon: Settings,
  },
  {
    title: "HR Automation & Digitalization",
    text: "Process automation design, workflow optimization, self-service portals, and digital HR transformation strategies.",
    targetId: "hr-automation",
    Icon: Workflow,
  },
];

const FULL_SPECTRUM_HRTECH = [
  {
    id: "hrms-selection",
    title: "HRMS Selection & Vendor Evaluation",
    description:
      "Comprehensive HRMS needs assessment, requirements definition, vendor landscape evaluation, RFP management, demo facilitation, scoring, and final platform selection recommendation.",
    deliverables: [
      "HR technology needs assessment and requirements analysis",
      "Current-state HR process and system evaluation",
      "HRMS vendor landscape and capabilities research",
      "RFP/RFI development and vendor communication",
      "Vendor demo facilitation and evaluation framework",
      "Scoring matrix, comparison analysis, and selection recommendation",
    ],
    outcome:
      "Optimal HRMS platform selection aligned with business needs, scalability requirements, budget constraints, integration architecture, and long-term digital HR roadmap.",
    Icon: Compass,
  },
  {
    id: "hrms-implementation",
    title: "HRMS Implementation & System Deployment",
    description:
      "End-to-end HRMS implementation including project management, system configuration, data migration, integration design, testing, training, change management, and go-live support.",
    deliverables: [
      "HRMS implementation roadmap and project plan",
      "System configuration and customization",
      "Data cleansing, mapping, and migration",
      "Integration design and API configuration",
      "User acceptance testing (UAT) and quality assurance",
      "End-user training and documentation",
      "Change management and stakeholder communication",
      "Go-live execution and post-deployment support",
    ],
    outcome:
      "Successful HRMS deployment with minimal disruption, high data accuracy, seamless integrations, strong user adoption, and immediate operational efficiency gains.",
    Icon: Settings,
  },
  {
    id: "hr-automation",
    title: "HR Process Automation & Workflow Design",
    description:
      "Design and implementation of automated HR workflows for recruitment, onboarding, performance, leave, attendance, approvals, and employee lifecycle processes — reducing manual work and increasing efficiency.",
    deliverables: [
      "HR process mapping and automation opportunity identification",
      "Automated workflow design (approvals, notifications, routing)",
      "Recruitment automation and applicant tracking",
      "Onboarding automation and employee self-service",
      "Leave and attendance automation",
      "Performance review and goal tracking automation",
      "Document management and digital signature integration",
    ],
    outcome:
      "Reduced administrative burden, faster HR process cycle times, improved data accuracy, enhanced employee experience, and freed-up HR bandwidth for strategic work.",
    Icon: Workflow,
  },
  {
    id: "digital-hr-strategy",
    title: "Digital HR Transformation Strategy",
    description:
      "Comprehensive digital transformation roadmap for HR function — including technology strategy, process digitization, self-service enablement, mobile HR, and analytics-driven decision-making.",
    deliverables: [
      "Digital HR maturity assessment and gap analysis",
      "Technology roadmap and phased implementation plan",
      "Employee self-service and manager self-service design",
      "Mobile HR strategy and app deployment",
      "HR analytics and dashboard implementation",
      "Chatbots, AI, and intelligent automation",
      "Change management and adoption strategy",
    ],
    outcome:
      "Modern, efficient HR operations with exceptional employee experiences, data-driven insights, strategic workforce planning capabilities, and sustainable competitive advantage.",
    Icon: Sparkles,
  },
  {
    id: "hr-analytics",
    title: "HR Analytics, Dashboards & Reporting",
    description:
      "Design and implementation of HR analytics frameworks, interactive dashboards, KPI tracking, workforce analytics, and predictive insights — enabling evidence-based HR decision-making.",
    deliverables: [
      "HR metrics framework and KPI identification",
      "Dashboard design and visualization (Power BI, Tableau, etc.)",
      "Workforce analytics and headcount reporting",
      "Turnover, retention, and attrition analytics",
      "Recruitment funnel and time-to-hire analysis",
      "Performance and talent analytics",
      "Predictive analytics and workforce planning",
    ],
    outcome:
      "Data-driven HR decisions, proactive workforce planning, improved talent management, cost optimization, and strategic business insights from HR data.",
    Icon: BarChart3,
  },
  {
    id: "hrms-integration",
    title: "HRMS Integration & System Optimization",
    description:
      "Integration of HRMS with payroll, finance, benefits platforms, background verification, recruitment tools, and continuous system optimization for performance, usability, and ROI maximization.",
    deliverables: [
      "Integration architecture design and API mapping",
      "Payroll and finance system integration",
      "Benefits administration and insurance platform integration",
      "Recruitment ATS and job portal integration",
      "Background verification and onboarding tool integration",
      "System health checks and performance optimization",
      "User adoption analysis and continuous improvement",
    ],
    outcome:
      "Seamless data flow across HR ecosystem, eliminated data silos, reduced manual data entry, improved data accuracy, and maximized HRMS investment ROI.",
    Icon: Link2,
  },
];

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Assess & Select",
    text: "Requirements definition and HRMS evaluation",
  },
  {
    step: "2",
    title: "Design & Configure",
    text: "System configuration and integration design",
  },
  {
    step: "3",
    title: "Deploy & Train",
    text: "Implementation, testing, and user training",
  },
  {
    step: "4",
    title: "Optimize & Support",
    text: "Adoption monitoring and continuous improvement",
  },
];

const ORGANIZATIONS_SERVED = [
  {
    title: "Growing SMEs",
    text: "Implementing first HRMS for scale",
    Icon: TrendingUp,
  },
  {
    title: "High-Growth Startups",
    text: "Scaling HR operations with technology",
    Icon: Rocket,
  },
  {
    title: "Large Enterprises",
    text: "Optimizing complex HRMS ecosystems",
    Icon: Building2,
  },
  {
    title: "Global Organizations",
    text: "Managing India HR technology deployment",
    Icon: Globe,
  },
];

const WHY_VIRTUS = [
  {
    title: "30+ Years HR Technology Experience",
    text: "Extensive implementation experience across HRMS platforms and HR automation tools.",
    Icon: Award,
  },
  {
    title: "Vendor-Agnostic Advisory",
    text: "Objective HRMS evaluation and selection based on your unique business needs.",
    Icon: Compass,
  },
  {
    title: "End-to-End Implementation",
    text: "Complete project management from selection through deployment and adoption.",
    Icon: Layers,
  },
  {
    title: "Change Management Expertise",
    text: "Strong focus on user adoption, training, and organizational change readiness.",
    Icon: CheckCircle2,
  },
  {
    title: "Post-Implementation Support",
    text: "Ongoing optimization, user support, and continuous improvement services.",
    Icon: ShieldCheck,
  },
  {
    title: "ROI-Focused Approach",
    text: "Measurable business outcomes, efficiency gains, and technology investment value.",
    Icon: Activity,
  },
];

export default function HrTechnologyAutomationAdvisoryClient() {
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
                  <Cpu className="w-3.5 h-3.5" />
                  HR Technology &amp; Automation Advisory
                </span>

                <h1 className="mt-5 font-heading text-4xl sm:text-5xl lg:text-[3.375rem] font-bold tracking-[-0.03em] leading-[1.08] text-brand-ink">
                  Strategic HRMS Selection &amp;{" "}
                  <span className="text-brand-primary">
                    Digital HR Transformation
                  </span>
                </h1>

                <p className="mt-5 max-w-2xl text-base sm:text-[1.0625rem] text-brand-inkMuted leading-relaxed">
                  Virtus HR Solutions guides organizations through comprehensive HR
                  technology selection, implementation, and digital transformation —
                  delivering automation, efficiency, analytics, and modern employee
                  experiences through strategic technology deployment.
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
                    Explore HR Technology
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </GlowButton>

                  <a
                    href="#full-spectrum-hrtech"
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
                        30+ Yrs
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        HR Tech Exp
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
                        Agnostic
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        Vendor Advice
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* HR Technology Philosophy */}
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
                HR Technology Philosophy
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We design technology strategies that automate administrative HR
                processes, enable data-driven decisions, and create exceptional employee
                experiences — balancing strategic need with implementation pragmatism.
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
                HR Technology Services
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                From HRMS selection to digital transformation and automation strategy.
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
        <section id="full-spectrum-hrtech" className="py-14 sm:py-20 px-5 sm:px-8 bg-white">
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
                Comprehensive HR Technology &amp; Automation Services
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Strategic HRMS selection, implementation, automation design, and digital
                HR transformation — from needs assessment through deployment, adoption,
                and continuous optimization.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {FULL_SPECTRUM_HRTECH.map(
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
                  Ready to Transform HR Through Technology?
                </h3>
                <p className="mt-2.5 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                  Whether you&apos;re selecting your first HRMS, upgrading legacy
                  systems, automating manual HR processes, or embarking on comprehensive
                  digital HR transformation, Virtus HR Solutions delivers strategic
                  technology advisory and hands-on implementation support. We combine deep
                  HR domain expertise with technology implementation experience to deliver
                  measurable business value.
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
                  Explore HR Technology Solutions
                  <ArrowRight className="w-4 h-4" />
                </GlowButton>
              </div>
            </motion.div>
          </div>
        </section>

        {/* HR Technology Implementation Model */}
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
                HR Technology Implementation Model
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                A structured approach to successful technology selection, deployment,
                and adoption.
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

        {/* Organizations Seeking HR Technology Excellence */}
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
                Organizations Seeking HR Technology Excellence
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                From startups implementing first HRMS to enterprises optimizing complex
                ecosystems.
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

        {/* Why Virtus HR for Technology Advisory */}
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
                Why Virtus HR for Technology Advisory
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Deep HR domain knowledge combined with technology implementation
                expertise.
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
                Transform HR Through Strategic Technology
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                Partner with Virtus HR Solutions for expert HRMS selection,
                implementation, automation strategy, and digital HR transformation —
                delivering efficiency, insights, and exceptional employee experiences.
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
                Explore HR Technology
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
