"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Compass,
  Cpu,
  DollarSign,
  FileText,
  Globe,
  GraduationCap,
  Heart,
  Layers,
  LogOut,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  UserPlus,
  X,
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

type CategoryId =
  | "all"
  | "strategy"
  | "compliance"
  | "performance"
  | "growth"
  | "recruitment";

interface ResourceArticle {
  id: string;
  categoryId: Exclude<CategoryId, "all">;
  categoryLabel: string;
  title: string;
  summary: string;
  featured?: boolean;
  takeaways: string[];
}

const CATEGORIES: ReadonlyArray<{
  id: Exclude<CategoryId, "all">;
  title: string;
  Icon: typeof Layers;
}> = [
  { id: "strategy", title: "HR Strategy & Leadership", Icon: Layers },
  { id: "compliance", title: "Compliance & Governance", Icon: ShieldCheck },
  { id: "performance", title: "Performance & Talent", Icon: BarChart3 },
  { id: "growth", title: "Organizational Growth", Icon: TrendingUp },
  { id: "recruitment", title: "Recruitment & Workforce", Icon: UserPlus },
];

const RESOURCES: ReadonlyArray<ResourceArticle> = [
  {
    id: "hr-strategy-growing",
    categoryId: "strategy",
    categoryLabel: "HR Strategy",
    title: "Designing HR Strategy for Growing Organizations",
    summary:
      "A comprehensive guide to building HR frameworks that scale with your business, from startup foundations to enterprise-level systems. Learn how to align people strategy with business objectives at every growth stage.",
    featured: true,
    takeaways: [
      "Establish clear role clarity, reporting structures, and decision rights early.",
      "Align hiring plans and capability building with 12-to-24-month business milestones.",
      "Introduce lightweight, scalable policies before headcount complexity increases.",
    ],
  },
  {
    id: "compliance-risks-smes",
    categoryId: "compliance",
    categoryLabel: "Compliance",
    title: "Common Compliance Risks for SMEs",
    summary:
      "Understanding the most frequent compliance gaps that small and medium enterprises face, and practical steps to address them before they become costly problems.",
    takeaways: [
      "Audit employment contracts, statutory registers, and payroll deductions quarterly.",
      "Ensure PF, ESIC, gratuity, and Shops & Establishments filings stay current.",
      "Document clear disciplinary, POSH, and grievance redressal procedures.",
    ],
  },
  {
    id: "rethinking-performance",
    categoryId: "performance",
    categoryLabel: "Performance",
    title: "Rethinking Performance Management",
    summary:
      "Moving beyond annual reviews to continuous performance frameworks that drive engagement, development, and business results.",
    takeaways: [
      "Replace once-a-year appraisals with quarterly goal check-ins and coaching.",
      "Separate developmental feedback conversations from compensation reviews.",
      "Tie individual KPIs directly to measurable team and organizational outcomes.",
    ],
  },
  {
    id: "scalable-hr-frameworks",
    categoryId: "growth",
    categoryLabel: "Growth",
    title: "Building Scalable HR Frameworks",
    summary:
      "How to create HR processes and systems that grow with your organization without requiring complete overhauls at each stage.",
    takeaways: [
      "Standardize onboarding, leave, and attendance workflows on cloud HRIS early.",
      "Design modular compensation bands that accommodate new roles cleanly.",
      "Build repeatable manager playbooks for hiring, feedback, and retention.",
    ],
  },
  {
    id: "workforce-planning",
    categoryId: "recruitment",
    categoryLabel: "Recruitment",
    title: "Strategic Workforce Planning",
    summary:
      "A practical approach to anticipating talent needs and building recruitment strategies that align with long-term business objectives.",
    takeaways: [
      "Map critical roles and skill gaps ahead of expansion or new project launches.",
      "Balance lateral hiring with internal mobility and structured campus pipelines.",
      "Track time-to-productivity and 90-day retention alongside time-to-fill.",
    ],
  },
  {
    id: "hr-strategic-partner",
    categoryId: "strategy",
    categoryLabel: "Leadership",
    title: "HR as a Strategic Business Partner",
    summary:
      "Elevating the HR function from administrative support to strategic advisory role within the organization.",
    takeaways: [
      "Translate workforce metrics (attrition, span of control, productivity) into business impact.",
      "Partner with leadership during org restructuring, M&A, and market expansion.",
      "Champion culture and leadership capability as competitive advantages.",
    ],
  },
  {
    id: "employment-law-updates",
    categoryId: "compliance",
    categoryLabel: "Compliance",
    title: "Employment Law Updates for Indian Businesses",
    summary:
      "Key regulatory changes affecting employment practices and what organizations need to know to maintain compliance.",
    takeaways: [
      "Review wage structures and statutory definitions across state-level rules.",
      "Keep fixed-term, contractor, and gig engagements properly classified.",
      "Maintain audit-ready digital documentation across all operating locations.",
    ],
  },
  {
    id: "employee-retention",
    categoryId: "performance",
    categoryLabel: "Talent",
    title: "Employee Retention Strategies That Work",
    summary:
      "Evidence-based approaches to reducing turnover and building an engaged workforce in competitive talent markets.",
    takeaways: [
      "Invest in first-90-days onboarding and manager effectiveness.",
      "Offer transparent career progression paths and targeted skill development.",
      "Use Total Rewards—beyond base pay—to recognize high-impact contributors.",
    ],
  },
  {
    id: "organizational-design",
    categoryId: "growth",
    categoryLabel: "Growth",
    title: "Organizational Design for Scale",
    summary:
      "Structuring teams, reporting lines, and decision-making processes to support rapid organizational growth.",
    takeaways: [
      "Eliminate overlapping accountabilities as teams grow past 50 and 200+ employees.",
      "Define clear spans of control and leadership layers for faster execution.",
      "Align cross-functional workflows around customer and delivery outcomes.",
    ],
  },
];

const POPULAR_TOPICS = [
  { label: "HR Policy Development", Icon: FileText },
  { label: "Compensation & Benefits", Icon: DollarSign },
  { label: "Onboarding Best Practices", Icon: UserCheck },
  { label: "Exit Management", Icon: LogOut },
  { label: "Employee Engagement", Icon: Heart },
  { label: "Talent Acquisition", Icon: UserPlus },
  { label: "Learning & Development", Icon: GraduationCap },
  { label: "HR Technology", Icon: Cpu },
  { label: "Statutory Compliance", Icon: ShieldCheck },
  { label: "Workforce Analytics", Icon: BarChart3 },
  { label: "Succession Planning", Icon: Compass },
  { label: "Culture Building", Icon: Sparkles },
];

const INSIGHT_PILLARS = [
  {
    title: "Based on Real Experience",
    text: "Every insight comes from hands-on consulting work with organizations across industries and growth stages.",
    Icon: Briefcase,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "Practical & Implementable",
    text: "Focused on actionable guidance you can apply immediately, not just theoretical concepts.",
    Icon: Settings,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Business-Aligned Thinking",
    text: "HR perspectives that connect people practices to measurable business outcomes and strategic goals.",
    Icon: Globe,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
];

export default function ResourcesClient() {
  const reducedMotion = Boolean(useReducedMotion());

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [activeArticle, setActiveArticle] = useState<ResourceArticle | null>(null);

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryService, setEnquiryService] = useState("HR Consulting");

  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeRole, setResumeRole] = useState("General Candidate Registration");

  const footerRef = useRef<HTMLElement>(null);
  const footerRevealRef = useRef<HTMLDivElement>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const articleDialogRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const skipFocusRestoreRef = useRef(false);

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

  useEffect(() => {
    if (!activeArticle) return;

    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusTimer = requestAnimationFrame(() => {
      const dialog = articleDialogRef.current;
      if (!dialog) return;
      const firstFocusable = dialog.querySelector<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      (firstFocusable ?? dialog).focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveArticle(null);
        return;
      }
      if (e.key !== "Tab") return;

      const dialog = articleDialogRef.current;
      if (!dialog) return;

      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusables.length === 0) {
        e.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!active || !dialog.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(focusTimer);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      if (!skipFocusRestoreRef.current && lastFocusedRef.current?.isConnected) {
        lastFocusedRef.current.focus();
      }
      skipFocusRestoreRef.current = false;
    };
  }, [activeArticle]);

  const openEnquiry = (service = "HR Consulting") => {
    setEnquiryService(service);
    setEnquiryOpen(true);
  };

  const openResume = (role = "General Candidate Registration") => {
    setResumeRole(role);
    setResumeOpen(true);
  };

  const filteredResources =
    selectedCategory === "all"
      ? RESOURCES
      : RESOURCES.filter((item) => item.categoryId === selectedCategory);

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
              Knowledge Hub
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT_QUINT }}
              className="mt-5 font-heading text-[2.5rem] sm:text-[3.5rem] lg:text-[4rem] font-bold tracking-[-0.038em] leading-[1.08] text-brand-ink"
            >
              Insights and Resources
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_QUINT }}
              className="mt-6 max-w-2xl mx-auto text-[0.96875rem] sm:text-[1.0625rem] leading-[1.68] text-brand-inkMuted"
            >
              Practical HR insights, guidance, and perspectives to help organizations
              and leaders make informed people decisions.
            </motion.p>
          </div>
        </section>

        {/* Browse by Topic: Resource Categories */}
        <section className="py-10 sm:py-14 px-5 sm:px-8 bg-white">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-10"
            >
              <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Browse by Topic
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Resource Categories
              </h2>
              <p className="mt-3 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Explore our collection of HR insights organized by the topics that
                matter most to your organization.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
            >
              {CATEGORIES.map(({ id, title, Icon }) => {
                const isActive = selectedCategory === id;
                return (
                  <motion.button
                    key={id}
                    type="button"
                    variants={cardItemVariant}
                    aria-pressed={isActive}
                    onClick={() =>
                      setSelectedCategory((prev) => (prev === id ? "all" : id))
                    }
                    className={`group rounded-[22px] border p-5 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4 ${
                      isActive
                        ? "bg-brand-primary text-white border-brand-primary shadow-pill"
                        : "bg-brand-surface text-brand-ink border-slate-200/75 hover:border-brand-primary/40 hover:bg-white"
                    } ${reducedMotion ? "" : "hover:-translate-y-0.5"}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                        isActive
                          ? "bg-white/15 text-white"
                          : "bg-brand-primarySoft text-brand-primary"
                      }`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <h3
                      className={`font-heading text-[0.96875rem] font-bold leading-snug ${
                        isActive ? "text-white" : "text-brand-ink"
                      }`}
                    >
                      {title}
                    </h3>
                  </motion.button>
                );
              })}
            </motion.div>

            {selectedCategory !== "all" && (
              <div className="mt-5 text-center">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className="text-xs font-semibold text-brand-primary hover:text-brand-primaryHover underline underline-offset-4"
                >
                  Show all {RESOURCES.length} resources
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Latest Insights: Featured Resources */}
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
                Latest Insights
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] text-brand-ink">
                Featured Resources
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                In-depth articles and guides based on real consulting experience and
                proven HR practices.
              </p>
            </motion.div>

            <motion.div
              layout={!reducedMotion}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredResources.map((article) => (
                <motion.article
                  key={article.id}
                  layout={!reducedMotion}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EASE_OUT_QUINT }}
                  className={`group relative rounded-[24px] bg-white border p-7 flex flex-col justify-between shadow-sm transition-transform duration-300 ${
                    article.featured && selectedCategory === "all"
                      ? "md:col-span-2 lg:col-span-3 border-indigo-200/80 bg-gradient-to-br from-[#F7F8FF] via-white to-[#EEF0FF]/60"
                      : "border-slate-200/75"
                  } ${reducedMotion ? "" : "hover:-translate-y-1"}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-block rounded-full bg-brand-primarySoft text-brand-primary px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.06em]">
                        {article.categoryLabel}
                      </span>
                      {article.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-primary text-white px-3 py-1 text-[0.6875rem] font-semibold">
                          <Star className="w-3 h-3 fill-current" />
                          Featured Guide
                        </span>
                      )}
                    </div>

                    <h3
                      className={`mt-4 font-heading font-bold tracking-[-0.02em] text-brand-ink ${
                        article.featured && selectedCategory === "all"
                          ? "text-2xl sm:text-[1.625rem]"
                          : "text-[1.25rem]"
                      }`}
                    >
                      {article.title}
                    </h3>

                    <p className="mt-2.5 text-[0.90625rem] leading-[1.65] text-brand-inkMuted max-w-4xl">
                      {article.summary}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="inline-flex items-center gap-1.5 text-[0.84375rem] font-semibold text-brand-ink group-hover:text-brand-primary transition-colors after:absolute after:inset-0"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Explore More: Popular Topics */}
        <section className="py-12 sm:py-16 px-5 sm:px-8 bg-white">
          <div className="max-w-[1100px] mx-auto text-center">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
            >
              <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Explore More
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.25rem] font-bold tracking-[-0.03em] text-brand-ink">
                Popular Topics
              </h2>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              {POPULAR_TOPICS.map(({ label, Icon }) => (
                <motion.span
                  key={label}
                  variants={cardItemVariant}
                  className={`group inline-flex items-center gap-2.5 rounded-full bg-brand-surface border border-indigo-100/90 pl-2 pr-4 py-1.5 text-[0.84375rem] font-medium text-brand-ink shadow-sm transition-all duration-300 ${
                    reducedMotion
                      ? ""
                      : "hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(75,74,239,0.28)]"
                  }`}
                >
                  <span className="relative inline-flex shrink-0">
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-1 rounded-full bg-brand-primary/35 blur-sm opacity-75 transition-all duration-300 group-hover:opacity-100 ${
                        reducedMotion ? "" : "group-hover:scale-110"
                      }`}
                    />
                    <span className="relative w-7 h-7 rounded-full bg-gradient-to-br from-[#8A89FF] via-[#5E5DF5] to-[#3B3AD9] ring-1 ring-white/40 shadow-[0_4px_14px_rgba(75,74,239,0.48),inset_0_1.5px_1px_rgba(255,255,255,0.6),inset_0_-2px_3px_rgba(28,25,110,0.45)] flex items-center justify-center">
                      <Icon
                        className="w-3.5 h-3.5 text-white drop-shadow-[0_1px_2px_rgba(20,18,90,0.45)]"
                        strokeWidth={2.2}
                      />
                    </span>
                  </span>
                  <span>{label}</span>
                </motion.span>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Our Approach: Why Our Insights Matter */}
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
                Our Approach
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] leading-[1.12] text-brand-ink">
                Why Our Insights Matter
              </h2>
              <p className="mt-3.5 max-w-xl mx-auto text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Our resources are grounded in practical experience and designed for
                real-world implementation.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
            >
              {INSIGHT_PILLARS.map(({ title, text, Icon, surfaceClass }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className={`rounded-[26px] border p-7 flex flex-col justify-between transition-transform duration-300 ${surfaceClass} ${
                    reducedMotion ? "" : "hover:-translate-y-1"
                  }`}
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-white shadow-sm flex items-center justify-center">
                      <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                    </div>
                    <h3 className="mt-5 font-heading text-[1.25rem] font-bold tracking-[-0.02em] text-brand-ink">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-[0.90625rem] leading-[1.65] text-brand-inkMuted">
                      {text}
                    </p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Ready for More CTA */}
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
                Ready for More
              </span>
              <h2 className="mt-4 font-heading text-2xl sm:text-[2.125rem] font-bold tracking-[-0.025em] leading-[1.15] text-brand-ink">
                Looking for Tailored Guidance?
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                While our resources provide valuable insights, every organization has
                unique challenges. Connect with our consultants to discuss your
                specific HR needs and explore customized solutions.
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
                href="/#services"
                className="inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-50 text-brand-ink border border-brand-ink/25 px-7 py-3.5 text-[0.875rem] font-semibold transition-colors duration-200"
              >
                View Our Services
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveArticle(null)}
            className="fixed inset-0 z-50 bg-[#131520]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              data-lenis-prevent
              ref={articleDialogRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="resource-modal-title"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.25, ease: EASE_OUT_QUINT }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[90vh] overflow-y-auto overscroll-contain subtle-scroll rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200/80 relative"
            >
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="inline-block rounded-full bg-brand-primarySoft px-3 py-1 text-[0.6875rem] font-semibold tracking-[0.06em] text-brand-primary uppercase">
                {activeArticle.categoryLabel}
              </span>
              <h2
                id="resource-modal-title"
                className="mt-3 font-heading text-2xl font-bold text-brand-ink pr-8"
              >
                {activeArticle.title}
              </h2>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-brand-inkMuted">
                {activeArticle.summary}
              </p>

              <div className="mt-6 rounded-2xl bg-brand-surface border border-slate-200/75 p-5">
                <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-brand-ink mb-3">
                  Key Takeaways
                </h3>
                <ul className="space-y-2.5">
                  {activeArticle.takeaways.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[0.875rem] text-brand-ink leading-snug"
                    >
                      <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="rounded-full bg-slate-100 hover:bg-slate-200 text-brand-ink px-5 py-2.5 text-xs font-semibold transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const topic = activeArticle.title;
                    skipFocusRestoreRef.current = true;
                    setActiveArticle(null);
                    openEnquiry(topic);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-primary hover:bg-brand-primaryHover text-white px-5 py-2.5 text-xs font-semibold transition-colors"
                >
                  Discuss With a Consultant
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
