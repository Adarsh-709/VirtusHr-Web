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
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Globe,
  GraduationCap,
  Layers,
  Presentation,
  Rocket,
  Sparkles,
  Target,
  TrendingUp,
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
    title: "Competency-Driven Learning",
    text: "Learning frameworks rooted in clear competency definitions and skill requirements for every role.",
    Icon: Compass,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "Behavioral Transformation",
    text: "Training programmes designed for measurable behavior change and sustainable skill adoption.",
    Icon: Sparkles,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Strategic Planning",
    text: "Structured learning calendars aligned with organizational priorities and business timelines.",
    Icon: Calendar,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
];

const SERVICE_AREAS = [
  {
    title: "Competency Frameworks",
    text: "Role-based competency definition, assessment frameworks, and development roadmaps aligned with organizational strategy and career progression.",
    targetId: "competency-frameworks",
    Icon: Layers,
  },
  {
    title: "Behavioral Training Programmes",
    text: "Interpersonal effectiveness, emotional intelligence, communication skills, and behavioral development programmes designed for measurable impact.",
    targetId: "behavioral-training",
    Icon: Users,
  },
  {
    title: "Learning Calendars & Planning",
    text: "Strategic learning calendars, annual training schedules, and capability-building roadmaps aligned with organizational priorities.",
    targetId: "learning-calendars",
    Icon: Calendar,
  },
];

const FULL_SPECTRUM_LEARNING = [
  {
    id: "competency-frameworks",
    title: "Competency Framework Design & Assessment",
    description:
      "Designing role-based competency frameworks, conducting competency assessments, defining proficiency levels, and creating development pathways for organizational roles and career progression.",
    deliverables: [
      "Role-based competency framework definition",
      "Competency dictionary and proficiency level descriptions",
      "Competency assessment methodologies and tools",
      "Individual competency gap identification",
      "Development roadmaps for capability improvement",
      "Career progression frameworks tied to competencies",
    ],
    outcome:
      "Clear competency expectations, objective capability assessment, targeted development interventions, and transparent career advancement pathways.",
    Icon: Layers,
  },
  {
    id: "behavioral-training",
    title: "Behavioral Training & Development Programmes",
    description:
      "Designing and delivering behavioral training focused on interpersonal effectiveness, emotional intelligence, communication, collaboration, and sustainable behavior change.",
    deliverables: [
      "Behavioral training curriculum design",
      "Communication and interpersonal skills workshops",
      "Emotional intelligence development programmes",
      "Conflict management and collaboration training",
      "Coaching and feedback skills development",
      "Pre and post-training behavioral assessments",
    ],
    outcome:
      "Improved interpersonal effectiveness, enhanced communication capabilities, better workplace relationships, increased collaboration, and measurable behavioral change.",
    Icon: Users,
  },
  {
    id: "learning-calendars",
    title: "Strategic Learning Calendars & Planning",
    description:
      "Creating annual learning calendars, strategic capability roadmaps, learning schedules, and integrated learning plans aligned with organizational priorities and business cycles.",
    deliverables: [
      "Annual learning calendar and training schedule",
      "Multi-year learning and capability roadmaps",
      "Learning priority matrix and sequencing",
      "Role-based learning pathways and progression plans",
      "Learning logistics and scheduling coordination",
      "Learning effectiveness tracking and adjustment mechanisms",
    ],
    outcome:
      "Systematic capability development, clear learning priorities, well-coordinated training delivery, optimized resource utilization, and sustained organizational learning momentum.",
    Icon: Calendar,
  },
  {
    id: "learning-needs-analysis",
    title: "Learning Needs Analysis & Gap Assessment",
    description:
      "Comprehensive organizational learning needs diagnosis, skills gap identification, competency assessment, and evidence-based recommendations for targeted learning interventions.",
    deliverables: [
      "Organization-wide learning needs assessment",
      "Skills gap analysis and prioritization",
      "Role-specific competency gap identification",
      "Benchmarking against industry standards",
      "Learning intervention recommendations",
      "Learning investment prioritization and sequencing",
    ],
    outcome:
      "Data-driven learning strategy, targeted capability investments, clear ROI justification, focused resource allocation, and measurable learning outcomes.",
    Icon: ClipboardCheck,
  },
  {
    id: "learning-delivery",
    title: "Learning Delivery & Facilitation Support",
    description:
      "Hands-on training delivery, facilitation support, learning content adaptation, and program execution ensuring engagement, knowledge transfer, and skill application.",
    deliverables: [
      "Expert training delivery and facilitation",
      "Interactive, engaging learning experiences",
      "Learning materials and resource development",
      "Participant engagement and knowledge checks",
      "Trainer certification and internal capability building",
      "Participant feedback and continuous improvement",
    ],
    outcome:
      "High participant engagement, effective knowledge transfer, practical skill application, positive learning experience, and measurable capability improvement.",
    Icon: Presentation,
  },
  {
    id: "learning-measurement",
    title: "Learning Effectiveness Measurement",
    description:
      "Systematic evaluation of learning impact using Kirkpatrick model, behavioral change assessment, competency improvement tracking, and business outcome measurement.",
    deliverables: [
      "Kirkpatrick Level 1-4 evaluation frameworks",
      "Learning satisfaction and reaction measurement",
      "Knowledge acquisition and skills assessment",
      "Behavioral change and application tracking",
      "Business impact and ROI measurement",
      "Learning analytics dashboards and reporting",
    ],
    outcome:
      "Evidence-based learning efficacy, demonstrated business impact, continuous program improvement, justified learning investments, and optimization of future interventions.",
    Icon: BarChart3,
  },
];

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Assess & Design",
    text: "Understand needs and design frameworks",
  },
  {
    step: "2",
    title: "Plan & Schedule",
    text: "Create learning calendars and roadmaps",
  },
  {
    step: "3",
    title: "Deliver & Execute",
    text: "Facilitate learning programmes and interventions",
  },
  {
    step: "4",
    title: "Measure & Improve",
    text: "Track impact and optimize continuously",
  },
];

const ORGANIZATIONS_SERVED = [
  {
    title: "Growing Organizations",
    text: "Building learning frameworks for rapid growth",
    Icon: TrendingUp,
  },
  {
    title: "Large Enterprises",
    text: "Scaling learning across complex organizations",
    Icon: Building2,
  },
  {
    title: "High-Growth Companies",
    text: "Building capability for exponential expansion",
    Icon: Rocket,
  },
  {
    title: "Global Organizations",
    text: "Managing learning across multicultural teams",
    Icon: Globe,
  },
];

const WHY_VIRTUS = [
  {
    title: "18+ Years L&D Expertise",
    text: "Deep experience in competency design, behavioral training, and learning strategy.",
    Icon: Award,
  },
  {
    title: "Evidence-Based Frameworks",
    text: "Competency models and learning designs grounded in research and best practices.",
    Icon: BookOpen,
  },
  {
    title: "Business-Aligned Learning",
    text: "Every framework and programme tied directly to organizational objectives.",
    Icon: Target,
  },
  {
    title: "Practical Implementation",
    text: "From design through execution with hands-on facilitation and support.",
    Icon: CheckCircle2,
  },
  {
    title: "Measurable Impact Focus",
    text: "Learning effectiveness tracking and continuous improvement built into every programme.",
    Icon: Activity,
  },
];

export default function TrainingLearningSolutionsClient() {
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
                  <GraduationCap className="w-3.5 h-3.5" />
                  Competency, Behavioral Training & Learning Calendars
                </span>

                <h1 className="mt-5 font-heading text-4xl sm:text-5xl lg:text-[3.375rem] font-bold tracking-[-0.03em] leading-[1.08] text-brand-ink">
                  Structured Learning Design for{" "}
                  <span className="text-brand-primary">Organizational Capability</span>
                </h1>

                <p className="mt-5 max-w-2xl text-base sm:text-[1.0625rem] text-brand-inkMuted leading-relaxed">
                  Virtus HR Solutions designs competency frameworks, delivers behavioral
                  training programmes, and creates strategic learning calendars that build
                  organizational capabilities, drive behavior change, and ensure
                  systematic skill development aligned with business priorities.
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
                    Discuss Your Learning Strategy
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </GlowButton>

                  <a
                    href="#full-spectrum-learning"
                    className="inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-50 text-brand-ink border border-slate-200 px-6 py-3.5 text-[0.9375rem] font-semibold transition-colors duration-200"
                  >
                    Explore Learning Services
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
                        18+ Yrs
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        L&amp;D Expertise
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
                        L1–L4
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        Kirkpatrick ROI
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Learning Framework & Strategy */}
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
                Learning Framework &amp; Strategy
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We design learning ecosystems grounded in competency clarity, behavioral
                change principles, and strategic calendar planning.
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
                Competency Frameworks, Behavioral Training &amp; Learning Calendars
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Comprehensive learning design and strategy services built for
                organizational capability development.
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
        <section id="full-spectrum-learning" className="py-14 sm:py-20 px-5 sm:px-8 bg-white">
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
                Comprehensive Competency, Behavioral Training &amp; Learning Calendar
                Services
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Strategic learning design and execution across competency definition,
                behavioral development, and systematic learning planning for
                organizational capability excellence.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {FULL_SPECTRUM_LEARNING.map(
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
                        Learning Outcome
                      </span>
                      <p className="mt-1 text-[0.84375rem] text-brand-inkMuted leading-relaxed">
                        {outcome}
                      </p>
                    </div>
                  </motion.article>
                )
              )}
            </motion.div>

            {/* Strategic Learning Framework Callout */}
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-10 rounded-[26px] bg-gradient-to-r from-[#EEF0FF] via-[#F7F8FF] to-[#EEF0FF] border border-indigo-200/70 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="max-w-3xl">
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-brand-ink">
                  Need a Strategic Learning Framework?
                </h3>
                <p className="mt-2.5 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                  Whether you&apos;re building competency frameworks for organizational
                  clarity, launching behavioral development programmes for culture change,
                  or creating strategic learning calendars for systematic capability
                  building, Virtus HR Solutions delivers integrated learning design
                  solutions tailored to your organizational context. We combine strategic
                  thinking with practical execution to create learning ecosystems that
                  drive measurable behavioral change and sustainable capability development.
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
                  Discuss Your Learning Framework Needs
                  <ArrowRight className="w-4 h-4" />
                </GlowButton>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Learning Design & Implementation Model */}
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
                Learning Design &amp; Implementation Model
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                A structured approach to building learning frameworks and delivering
                capability development programmes.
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

        {/* Organizations Seeking Learning Excellence */}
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
                Organizations Seeking Learning Excellence
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                From startups building first competency models to enterprises
                transforming learning culture.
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

        {/* Why Virtus HR for Learning Frameworks */}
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
                Why Virtus HR for Learning Frameworks
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Experience in learning strategy, proven design methodologies, and
                practical implementation expertise.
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
                Build Organizational Learning Excellence
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                Partner with Virtus HR Solutions for competency frameworks, behavioral
                training, and learning calendars that drive measurable capability
                development and sustainable organizational growth.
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
                Discuss Your Learning Strategy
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
