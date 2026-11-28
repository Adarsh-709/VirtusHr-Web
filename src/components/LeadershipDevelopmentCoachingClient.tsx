"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Crown,
  HeartHandshake,
  Layers,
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

const PHILOSOPHY_PILLARS = [
  {
    title: "People-Centered Leadership",
    text: "Leadership rooted in empathy, authentic communication, and genuine commitment to people development.",
    Icon: HeartHandshake,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "Behavioral Excellence",
    text: "Leadership effectiveness built on self-awareness, emotional intelligence, and deliberate behavior change.",
    Icon: Sparkles,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Strategic Impact",
    text: "Leadership development aligned with organizational strategy and measurable business outcomes.",
    Icon: Target,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
  {
    title: "Succession Readiness",
    text: "Building leadership pipeline and ensuring continuity of strategic leadership at all levels.",
    Icon: TrendingUp,
    surfaceClass: "bg-[#F3EEFE] border-[#E1D6FB]/75",
  },
];

const SERVICE_AREAS = [
  {
    title: "Leadership Development Programmes",
    text: "Structured leadership journeys, executive retreats, leadership academies, and cohort-based development for senior and emerging leaders.",
    targetId: "leadership-programmes",
    Icon: Award,
  },
  {
    title: "Manager Effectiveness Training",
    text: "People management essentials, performance conversations, team leadership, and first-time manager transition programmes.",
    targetId: "manager-effectiveness",
    Icon: Users,
  },
  {
    title: "Executive Coaching",
    text: "One-on-one coaching for executive transitions, leadership effectiveness, strategic thinking, and high-stakes decision-making.",
    targetId: "executive-coaching",
    Icon: Compass,
  },
];

const FULL_SPECTRUM_LEADERSHIP = [
  {
    id: "leadership-programmes",
    title: "Leadership Development Programmes",
    description:
      "Structured leadership journeys, executive retreats, leadership academies, and cohort-based development designed to build leadership bench strength, develop strategic thinking, and create leadership culture.",
    deliverables: [
      "Executive leadership development programmes",
      "High-potential acceleration and succession readiness",
      "Leadership academies and institutes",
      "Strategic thinking and innovation workshops",
      "Leadership effectiveness assessments",
      "Peer coaching and peer learning circles",
    ],
    outcome:
      "Stronger leadership bench strength, enhanced strategic capability, improved succession readiness, and leaders equipped for organizational challenges.",
    Icon: Award,
  },
  {
    id: "manager-effectiveness",
    title: "Manager Effectiveness & People Leadership",
    description:
      "Comprehensive manager development covering people management fundamentals, performance conversations, team leadership, delegation, coaching skills, and first-time manager transition support.",
    deliverables: [
      "First-time manager transition programmes",
      "Performance management and feedback mastery",
      "Team building and team effectiveness",
      "Coaching and mentoring skills",
      "Delegation and decision-making",
      "Manager certification and ongoing support",
    ],
    outcome:
      "Confident and capable managers, improved team performance, higher employee engagement, better retention, and consistent application of people management practices.",
    Icon: Users,
  },
  {
    id: "executive-coaching",
    title: "Executive Coaching & Transitions",
    description:
      "One-on-one executive coaching for leadership transitions, executive effectiveness, strategic decision-making, emotional intelligence, and high-stakes leadership challenges.",
    deliverables: [
      "Executive transition and onboarding coaching",
      "One-on-one leadership coaching",
      "360-degree feedback and leadership assessments",
      "Emotional intelligence development",
      "Strategic thinking coaching",
      "Board preparation and presentation skills",
    ],
    outcome:
      "Enhanced executive effectiveness, faster transition success, improved strategic decision-making, and greater personal leadership impact.",
    Icon: Compass,
  },
  {
    id: "succession-planning",
    title: "Succession Planning & Pipeline Development",
    description:
      "Strategic succession planning, high-potential identification and development, talent pipeline building, and leadership continuity planning for critical roles.",
    deliverables: [
      "Succession planning frameworks",
      "High-potential identification and assessment",
      "Talent pipeline development programmes",
      "Critical role readiness planning",
      "Accelerated development for ready-now successors",
      "Leadership continuity strategies",
    ],
    outcome:
      "Reduced vacancy risk, ready-now successors for critical roles, reduced talent loss, and strategic leadership continuity assurance.",
    Icon: Layers,
  },
  {
    id: "leadership-assessments",
    title: "Leadership Assessments & Feedback",
    description:
      "Comprehensive leadership assessments, 360-degree feedback, psychometric evaluations, and behavioral feedback designed to drive self-awareness and development.",
    deliverables: [
      "360-degree leadership feedback",
      "Psychometric and behavioral assessments",
      "Leadership competency assessments",
      "Emotional intelligence evaluations",
      "High-potential assessment centres",
      "Development planning from assessments",
    ],
    outcome:
      "Enhanced self-awareness, clarity on development areas, objective feedback, targeted development planning, and measurable growth.",
    Icon: ClipboardCheck,
  },
  {
    id: "team-leadership",
    title: "Team Leadership & Dynamics",
    description:
      "Team effectiveness building, team coaching, cross-functional collaboration, resolving team dynamics, and building high-performing teams.",
    deliverables: [
      "Team coaching and effectiveness",
      "Team dynamics and conflict resolution",
      "Cross-functional collaboration",
      "High-performance team building",
      "Trust and psychological safety",
      "Team leadership alignment workshops",
    ],
    outcome:
      "Stronger team performance, improved collaboration, reduced conflicts, increased team trust, and aligned team objectives.",
    Icon: HeartHandshake,
  },
];

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Assess",
    text: "Evaluate current leadership and identify development needs",
  },
  {
    step: "2",
    title: "Design",
    text: "Create tailored development programmes and coaching plans",
  },
  {
    step: "3",
    title: "Deliver",
    text: "Execute programmes and coaching with hands-on support",
  },
  {
    step: "4",
    title: "Impact",
    text: "Track leadership effectiveness and organizational outcomes",
  },
];

const LEADERSHIP_LEVELS = [
  {
    title: "Emerging Leaders",
    text: "Building future leadership capability",
    Icon: Sparkles,
  },
  {
    title: "First-Time Managers",
    text: "Managing transition to people leadership",
    Icon: UserCheck,
  },
  {
    title: "Senior Leaders",
    text: "Strategic thinking and organizational impact",
    Icon: Briefcase,
  },
  {
    title: "Executives",
    text: "C-suite and board-level leadership",
    Icon: Crown,
  },
];

const WHY_VIRTUS = [
  {
    title: "30+ Years Leadership Experience",
    text: "Deep expertise in leadership development, executive coaching, and organizational transformation.",
    Icon: Award,
  },
  {
    title: "Practitioner-Led Coaching",
    text: "Coaching from experienced leaders who understand real-world organizational challenges.",
    Icon: UserCheck,
  },
  {
    title: "Business-Aligned Development",
    text: "Leadership programmes tied directly to organizational strategy and business outcomes.",
    Icon: Target,
  },
  {
    title: "Personalized Coaching",
    text: "One-on-one coaching tailored to individual leadership challenges and aspirations.",
    Icon: Compass,
  },
  {
    title: "Cross-Industry Experience",
    text: "Proven success developing leaders across BFSI, Manufacturing, Pharma, IT, and other sectors.",
    Icon: Building2,
  },
  {
    title: "Measurable Leadership Impact",
    text: "Development programmes with clear metrics, leadership effectiveness tracking, and demonstrated outcomes.",
    Icon: Activity,
  },
];

export default function LeadershipDevelopmentCoachingClient() {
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
                  <Award className="w-3.5 h-3.5" />
                  Leadership Development &amp; Coaching
                </span>

                <h1 className="mt-5 font-heading text-4xl sm:text-5xl lg:text-[3.375rem] font-bold tracking-[-0.03em] leading-[1.08] text-brand-ink">
                  Build Transformational{" "}
                  <span className="text-brand-primary">Leadership Capability</span>
                </h1>

                <p className="mt-5 max-w-2xl text-base sm:text-[1.0625rem] text-brand-inkMuted leading-relaxed">
                  Virtus HR Solutions develops leaders at every level through structured
                  leadership programmes, manager effectiveness training, executive
                  coaching, and succession planning that creates bench strength, drives
                  organizational transformation, and builds sustainable leadership
                  cultures.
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
                    Discuss Your Leadership Needs
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </GlowButton>

                  <a
                    href="#full-spectrum-leadership"
                    className="inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-50 text-brand-ink border border-slate-200 px-6 py-3.5 text-[0.9375rem] font-semibold transition-colors duration-200"
                  >
                    Explore Leadership Services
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
                        Leadership Exp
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
                        All Levels
                      </div>
                      <div className="text-[0.75rem] text-brand-inkMuted mt-0.5">
                        C-Suite to Managers
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Leadership Development Philosophy */}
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
                Leadership Development Philosophy
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We build leaders through practical experience, behavioral coaching, and
                structured development aligned with organizational strategy.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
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
                Leadership Development &amp; Coaching Services
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Comprehensive leadership development across strategic, managerial, and
                emerging leader levels.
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
        <section id="full-spectrum-leadership" className="py-14 sm:py-20 px-5 sm:px-8 bg-white">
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
                Comprehensive Leadership Development &amp; Coaching Services
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Strategic leadership development and executive coaching across all
                organizational levels — from emerging leaders to C-suite executives —
                designed for measurable leadership impact and sustainable organizational
                success.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {FULL_SPECTRUM_LEADERSHIP.map(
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
                        Leadership Outcome
                      </span>
                      <p className="mt-1 text-[0.84375rem] text-brand-inkMuted leading-relaxed">
                        {outcome}
                      </p>
                    </div>
                  </motion.article>
                )
              )}
            </motion.div>

            {/* Customized Leadership Callout */}
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-10 rounded-[26px] bg-gradient-to-r from-[#EEF0FF] via-[#F7F8FF] to-[#EEF0FF] border border-indigo-200/70 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="max-w-3xl">
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-brand-ink">
                  Need Customized Leadership Development?
                </h3>
                <p className="mt-2.5 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                  Whether you&apos;re developing emerging leaders for growth,
                  strengthening manager capability for performance, preparing executives
                  for strategic roles, or building succession readiness for critical
                  positions, Virtus HR Solutions delivers tailored leadership development
                  solutions. We combine structured programmes with personalized coaching
                  to create leaders who drive organizational transformation and sustained
                  success.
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
                  Discuss Your Leadership Strategy
                  <ArrowRight className="w-4 h-4" />
                </GlowButton>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Leadership Development Model */}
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
                Leadership Development Model
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                A structured approach to building leadership capability and driving
                sustainable organizational impact.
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

        {/* Leadership at Every Level */}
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
                Who We Develop
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Leadership at Every Level
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                From first-time managers to C-suite executives, we develop leaders
                across all organizational levels.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {LEADERSHIP_LEVELS.map(({ title, text, Icon }) => (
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

        {/* Why Virtus HR for Leadership Development */}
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
                Why Virtus HR for Leadership Development
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Experienced practitioners, proven coaching methodologies, and measurable
                leadership impact.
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
                Develop Leaders Who Transform Organizations
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                Partner with Virtus HR Solutions for leadership development and executive
                coaching that builds capability, drives strategic impact, and creates
                sustainable organizational success.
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
                Discuss Your Leadership Needs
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
