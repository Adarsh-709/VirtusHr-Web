"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckSquare,
  Clock,
  DollarSign,
  Globe,
  GraduationCap,
  Heart,
  Home,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  User,
  Users,
  Wrench,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import ScrollProgressIndicator from "@/components/ScrollProgressIndicator";
import Footer from "@/components/Footer";
import EnquiryModal from "@/components/EnquiryModal";
import ResumeModal from "@/components/ResumeModal";
import DottedIndiaMap from "@/components/DottedIndiaMap";
import { FloatingHex3D } from "@/components/BrandMarks";
import {
  EASE_OUT_QUINT,
  VIEWPORT_ONCE,
  cardItemVariant,
  fadeUpVariant,
  staggerContainer,
} from "@/lib/motion";

const WHO_HIGHLIGHTS = [
  { label: "Independent HR Advisory Firm", Icon: ShieldCheck },
  { label: "Advisory-Led Approach", Icon: MessageSquare },
  { label: "SME & Enterprise Support", Icon: Briefcase },
  { label: "People & Business Balance", Icon: Target },
];

const LEADERS = [
  {
    name: "Kunal Dutta",
    role: "Founder",
    alma: "XISS Ranchi",
    image: "/images/founders/Kunal.jpeg",
    initials: "KD",
    bio: "A seasoned HR leader with 30+ years of experience across Manufacturing, Pharma, and Renewable Energy. Kunal specializes in building HR functions, driving organizational transformation, and aligning people strategy with business outcomes.",
    tags: ["HR Digitization", "Performance Management", "OD Interventions"],
    experience: "Mitsubishi Chemical · Sun Pharma · Alkem Labs",
    RoleIcon: ShieldCheck,
  },
  {
    name: "Mukesh Singh Bhadauria",
    role: "Senior Advisor",
    alma: "PGCHRM – XLRI 2009",
    image: "/images/team/Mukesh.jpeg",
    initials: "MB",
    bio: "A global HR and Total Rewards leader with 26+ years across Pharma, Telecom, and Shared Services. Mukesh specializes in compensation design, ESOP structures, and scalable HR systems that drive organizational growth and talent retention.",
    tags: ["Total Rewards", "ESOP Design", "HR Automation"],
    experience: "Jubilant Life Sciences · BCG · Bain & Co",
    RoleIcon: Users,
  },
];

const PHILOSOPHY = [
  {
    keyword: "Create",
    title: "Build Strong Foundations",
    text: "We help organizations create robust HR foundations, from policy frameworks and organizational structures to performance systems and compliance protocols.",
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
    badgeText: "Foundation",
  },
  {
    keyword: "Evolve",
    title: "Adapt & Modernize",
    text: "Business environments change, and HR practices must evolve accordingly. We help organizations modernize their approaches, adopt scalable systems, and stay aligned with best practices.",
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
    badgeText: "Modernization",
  },
  {
    keyword: "Grow",
    title: "Enable Sustainable Growth",
    text: "Ultimately, effective HR drives growth through better performance and retention, and for individuals through meaningful career development. We focus on outcomes that matter.",
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
    badgeText: "Outcomes",
  },
];

const EXPERTISE_ITEMS = [
  {
    title: "HR Consulting",
    text: "Strategic advisory and implementation across the full HR spectrum — organizational design, performance systems, policy frameworks, training, compensation restructuring, ESOP design, and HR transformation. Built for organizations that need both the thinking and the execution.",
    Icon: BookOpen,
    action: "enquiry" as const,
    service: "HR Consulting",
  },
  {
    title: "HR Services",
    text: "Operational HR support including payroll management, compliance, and HR operations for organizations seeking execution capability.",
    Icon: Users,
    action: "enquiry" as const,
    service: "HR Consulting",
  },
  {
    title: "Recruitment & Talent",
    text: "End-to-end recruitment solutions and executive search to help organizations find and secure the right talent.",
    Icon: Search,
    action: "enquiry" as const,
    service: "Recruitment & Staffing",
  },
  {
    title: "Career in India",
    text: "Career facilitation for professionals seeking opportunities in India through structured processes and trusted networks.",
    Icon: Globe,
    action: "resume" as const,
    service: "General Candidate Registration",
  },
  {
    title: "Training & Learning Solutions",
    text: "Capability-building programmes designed for measurable impact — from functional skill workshops to leadership academies, structured around your business context and delivered by seasoned practitioners.",
    Icon: GraduationCap,
    action: "enquiry" as const,
    service: "HR Consulting",
  },
  {
    title: "Compensation, ESOP & Payroll",
    text: "End-to-end advisory and execution across compensation restructuring, ESOP design, and payroll cum statutory compliance outsourcing — so your rewards architecture and people operations stay competitive, compliant, and cost-efficient.",
    Icon: DollarSign,
    action: "enquiry" as const,
    service: "Organizational Design & ESOP",
  },
];

const WHY_ITEMS = [
  {
    title: "30+ Years Experience",
    text: "Deep industry knowledge across sectors",
    Icon: Clock,
  },
  {
    title: "Practical Solutions",
    text: "Implementable frameworks, not theory",
    Icon: CheckSquare,
  },
  {
    title: "Compliance-First",
    text: "Strong regulatory understanding",
    Icon: ShieldCheck,
  },
  {
    title: "Advisory + Execution",
    text: "Strategy and implementation capability",
    Icon: Wrench,
  },
  {
    title: "Long-Term Partnership",
    text: "Relationship-focused engagement",
    Icon: Heart,
  },
  {
    title: "Business-Aligned",
    text: "Solutions tied to business outcomes",
    Icon: Target,
  },
];

const CLIENT_GROUPS = [
  { title: "SMEs", Icon: Building2 },
  { title: "Growing Organizations", Icon: TrendingUp },
  { title: "Enterprises", Icon: Home },
  { title: "Multi-Location Teams", Icon: Users },
  { title: "Career Professionals", Icon: User },
];

function LeaderAvatar({
  src,
  alt,
  initials,
}: {
  src: string;
  alt: string;
  initials: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-label={alt}
        className="w-full h-full flex items-center justify-center bg-brand-primarySoft font-heading text-2xl font-bold text-brand-primary select-none"
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover object-top"
    />
  );
}

export default function AboutClient() {
  const reducedMotion = Boolean(useReducedMotion());

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryService, setEnquiryService] = useState("HR Consulting");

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

  const openEnquiry = (service = "HR Consulting") => {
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
          className="relative overflow-hidden pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24 px-5 sm:px-8"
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

          <div className="relative z-10 max-w-[880px] mx-auto text-center">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_QUINT }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-indigo-100/80 shadow-sm px-4 py-1.5 text-[0.71875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-primary" strokeWidth={2} />
              Who We Are
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT_QUINT }}
              className="mt-5 font-heading text-[2.5rem] sm:text-[3.5rem] lg:text-[4rem] font-bold tracking-[-0.038em] leading-[1.08] text-brand-ink"
            >
              About Virtus HR Solutions
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_QUINT }}
              className="mt-6 max-w-2xl mx-auto text-[0.96875rem] sm:text-[1.0625rem] leading-[1.68] text-brand-inkMuted"
            >
              Virtus HR Solutions is a professional HR consulting and services firm
              supporting organizations and professionals through structured, ethical,
              and business-aligned HR solutions.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT_QUINT }}
              className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <button
                type="button"
                onClick={() => openEnquiry("HR Consulting")}
                className={`group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1C1D24] hover:bg-brand-primary px-8 py-4 text-[0.90625rem] font-semibold text-white shadow-[0_14px_28px_-12px_rgba(22,24,34,0.45)] transition-all duration-200 ${
                  reducedMotion ? "" : "hover:-translate-y-0.5"
                }`}
              >
                <Users className="w-4 h-4" />
                Talk to an HR Consultant
              </button>
              <button
                type="button"
                onClick={() => openResume("General Candidate Registration")}
                className={`group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-white/85 hover:bg-white px-8 py-4 text-[0.90625rem] font-semibold text-brand-ink border border-brand-ink/75 hover:border-brand-primary hover:text-brand-primary transition-all duration-200 ${
                  reducedMotion ? "" : "hover:-translate-y-0.5"
                }`}
              >
                <Briefcase className="w-4 h-4" />
                Drop your resume
              </button>
            </motion.div>
          </div>
        </section>

        {/* Who We Are */}
        <section className="py-12 sm:py-16 px-5 sm:px-8 bg-white">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="lg:col-span-6"
            >
              <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Who We Are
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] leading-[1.14] text-brand-ink">
                Advisory-led HR built for sustainable business success
              </h2>
              <p className="mt-4 text-[0.96875rem] text-brand-inkMuted leading-[1.72]">
                Virtus HR Solutions is an independent HR consulting and services firm
                built on the principle that effective human resource management is the
                foundation of sustainable business success.
              </p>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-[1.72]">
                We take an advisory-led approach, working closely with leadership teams
                to understand their unique challenges and craft solutions that balance
                people needs with business objectives.
              </p>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-[1.72]">
                From growing SMEs building their first HR frameworks to established
                enterprises optimizing their people practices, we provide structured,
                practical guidance that drives real organizational impact.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              custom={0.08}
              className="lg:col-span-6 rounded-[28px] bg-brand-surface border border-indigo-100/80 p-7 sm:p-9"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
                <span className="font-heading text-base font-bold text-brand-ink">
                  Core Strengths
                </span>
                <span className="rounded-full bg-brand-primarySoft text-brand-primary px-3 py-0.5 text-[0.6875rem] font-semibold">
                  VirtusHR
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {WHO_HIGHLIGHTS.map(({ label, Icon }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3.5 rounded-2xl bg-white border border-slate-100 p-4 shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand-primarySoft flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-brand-primary" strokeWidth={2} />
                    </div>
                    <span className="text-sm font-semibold text-brand-ink leading-snug">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Leadership */}
        <section className="py-12 sm:py-16 px-5 sm:px-8 bg-brand-surface border-y border-slate-200/60">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-indigo-100/80 shadow-sm px-3.5 py-1 text-[0.71875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Leadership
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] leading-[1.12] text-brand-ink">
                Meet Our Leadership
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Seasoned HR leaders with decades of experience driving organizational
                transformation and people-centered strategies.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-2 gap-7"
            >
              {LEADERS.map((leader) => {
                const RoleIcon = leader.RoleIcon;
                return (
                  <motion.article
                    key={leader.name}
                    variants={cardItemVariant}
                    className={`rounded-[28px] bg-white border border-slate-200/75 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row gap-6 items-start transition-transform duration-300 ${
                      reducedMotion ? "" : "hover:-translate-y-1"
                    }`}
                  >
                    <div className="w-28 h-28 sm:w-36 sm:h-44 rounded-2xl overflow-hidden bg-brand-primarySoft shrink-0 border border-slate-100">
                      <LeaderAvatar
                        src={leader.image}
                        alt={`${leader.name} – ${leader.role}, Virtus HR Solutions`}
                        initials={leader.initials}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primarySoft text-brand-primary px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.06em]">
                        <RoleIcon className="w-3.5 h-3.5" />
                        {leader.role}
                      </span>

                      <h3 className="mt-3 font-heading text-2xl font-bold tracking-[-0.02em] text-brand-ink">
                        {leader.name}
                      </h3>

                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-inkMuted">
                        <GraduationCap className="w-3.5 h-3.5 text-brand-primary" />
                        {leader.alma}
                      </p>

                      <p className="mt-3 text-[0.875rem] leading-[1.65] text-brand-inkMuted">
                        {leader.bio}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {leader.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-brand-surface border border-slate-200/80 px-3 py-1 text-[0.6875rem] font-semibold text-brand-ink"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-slate-100">
                        <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-brand-inkMuted">
                          Experience
                        </span>
                        <span className="mt-0.5 block text-[0.8125rem] font-semibold text-brand-ink">
                          {leader.experience}
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* Philosophy: Create. Evolve. Grow. */}
        <section className="py-10 sm:py-12 px-4 sm:px-7 lg:px-10 bg-white">
          <div className="max-w-[1320px] mx-auto relative overflow-hidden rounded-[28px] sm:rounded-[36px] bg-gradient-to-b from-[#EEF0FF]/90 via-[#F5F6FC] to-[#F7F8FC] border border-indigo-100/80 px-5 sm:px-10 lg:px-12 pt-14 sm:pt-16 pb-12 sm:pb-16">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-indigo-100/80 shadow-sm px-3.5 py-1 text-[0.71875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Our Philosophy
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] leading-[1.12] text-brand-ink">
                Create. Evolve. Grow.
              </h2>
              <p className="mt-3.5 max-w-xl mx-auto text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Our tagline reflects our approach to building sustainable HR systems
                that support organizational and individual growth.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
            >
              {PHILOSOPHY.map((item) => (
                <motion.article
                  key={item.keyword}
                  variants={cardItemVariant}
                  className={`rounded-[26px] border pt-8 px-6 sm:px-7 pb-0 overflow-hidden flex flex-col justify-between transition-transform duration-300 ${
                    item.surfaceClass
                  } ${reducedMotion ? "" : "hover:-translate-y-1"}`}
                >
                  <div>
                    <span className="inline-block rounded-full bg-white/85 px-3 py-1 text-[0.6875rem] font-bold text-brand-primary uppercase tracking-[0.08em]">
                      {item.keyword}
                    </span>
                    <h3 className="mt-4 font-heading text-[1.3125rem] font-bold tracking-[-0.02em] text-brand-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[0.90625rem] leading-[1.65] text-brand-inkMuted">
                      {item.text}
                    </p>
                  </div>

                  <div className="bg-white rounded-t-2xl px-5 py-4 shadow-sm border border-white/80 mt-7 flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-ink">
                      {item.keyword}
                    </span>
                    <span className="rounded-full bg-brand-primarySoft text-brand-primary px-2.5 py-0.5 text-[0.6875rem] font-semibold">
                      {item.badgeText}
                    </span>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* What We Do (6 Expertise Cards) */}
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
                Our Expertise
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] text-brand-ink">
                What We Do
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Comprehensive HR consulting and services across the full spectrum of
                people management needs.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {EXPERTISE_ITEMS.map(({ title, text, Icon, action, service }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className={`group relative rounded-[24px] bg-brand-surface border border-slate-200/75 p-7 flex flex-col justify-between transition-transform duration-300 ${
                    reducedMotion ? "" : "hover:-translate-y-1"
                  }`}
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center">
                      <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                    </div>
                    <h3 className="mt-5 font-heading text-[1.25rem] font-bold tracking-[-0.02em] text-brand-ink">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-[0.90625rem] leading-[1.65] text-brand-inkMuted">
                      {text}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200/70">
                    <button
                      type="button"
                      onClick={() =>
                        action === "resume"
                          ? openResume(service)
                          : openEnquiry(service)
                      }
                      className="inline-flex items-center gap-1.5 text-[0.84375rem] font-semibold text-brand-ink group-hover:text-brand-primary transition-colors after:absolute after:inset-0"
                    >
                      <span>
                        {action === "resume" ? "Submit your profile" : `Enquire about ${title}`}
                      </span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Why Virtus HR Solutions & Who We Work With */}
        <section className="py-12 sm:py-16 px-5 sm:px-8 bg-brand-surface border-t border-slate-200/60">
          <div className="max-w-[1320px] mx-auto space-y-16">
            <div>
              <motion.div
                variants={fadeUpVariant}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="max-w-2xl mx-auto text-center mb-10"
              >
                <span className="inline-block rounded-full bg-white border border-indigo-100/80 shadow-sm px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                  Why Choose Us
                </span>
                <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                  Why Virtus HR Solutions
                </h2>
                <p className="mt-3 text-[0.96875rem] text-brand-inkMuted">
                  Experience, expertise, and a commitment to practical, implementable
                  solutions.
                </p>
              </motion.div>

              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {WHY_ITEMS.map(({ title, text, Icon }) => (
                  <motion.article
                    key={title}
                    variants={cardItemVariant}
                    className="flex items-start gap-4 rounded-2xl bg-white border border-slate-200/75 p-5 shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand-primarySoft flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-brand-primary" strokeWidth={2} />
                    </div>
                    <div>
                      <h3 className="font-heading text-base font-bold text-brand-ink">
                        {title}
                      </h3>
                      <p className="mt-1 text-[0.84375rem] text-brand-inkMuted">
                        {text}
                      </p>
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            </div>

            <div>
              <motion.div
                variants={fadeUpVariant}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="max-w-2xl mx-auto text-center mb-9"
              >
                <span className="inline-block rounded-full bg-white border border-indigo-100/80 shadow-sm px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                  Our Clients
                </span>
                <h2 className="mt-4 font-heading text-3xl sm:text-[2.25rem] font-bold tracking-[-0.03em] text-brand-ink">
                  Who We Work With
                </h2>
                <p className="mt-3 text-[0.96875rem] text-brand-inkMuted">
                  Organizations and professionals seeking structured, professional HR
                  support.
                </p>
              </motion.div>

              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"
              >
                {CLIENT_GROUPS.map(({ title, Icon }) => (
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
          </div>
        </section>

        {/* Partner CTA Banner */}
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
                Create · Evolve · Grow
              </span>
              <h2 className="mt-4 font-heading text-2xl sm:text-[2.125rem] font-bold tracking-[-0.025em] leading-[1.15] text-brand-ink">
                Partner with Virtus HR Solutions
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                For structured, future-ready HR support that aligns people practices
                with business goals and drives sustainable organizational success.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openEnquiry("HR Consulting")}
                className={`group inline-flex items-center justify-center gap-2 rounded-full bg-brand-primary hover:bg-brand-primaryHover text-white px-7 py-3.5 text-[0.875rem] font-semibold shadow-pill transition-all duration-200 ${
                  reducedMotion ? "" : "hover:-translate-y-0.5"
                }`}
              >
                Talk to an HR Consultant
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <a
                href="#contact"
                className="inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-50 text-brand-ink border border-brand-ink/25 px-7 py-3.5 text-[0.875rem] font-semibold transition-colors duration-200"
              >
                Contact Us
              </a>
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
