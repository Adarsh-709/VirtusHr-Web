"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Clock,
  Factory,
  Globe,
  Layers,
  Monitor,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Truck,
  UserPlus,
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

const APPROACH_CARDS = [
  {
    title: "Sector-Specific Challenges",
    text: "Deep understanding of industry regulations, workforce dynamics, and operational requirements that shape HR priorities.",
    Icon: BarChart3,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "Tailored Execution",
    text: "Customized HR consulting and service delivery designed to address the operational realities of your business environment.",
    Icon: Settings,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Scalable Models",
    text: "Flexible HR frameworks that grow with your organization, from startups to established enterprises across sectors.",
    Icon: TrendingUp,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
];

const INDUSTRY_CARDS = [
  {
    title: "Manufacturing and Engineering",
    text: "Skilled workforce planning, compliance management, and performance systems for production-driven environments.",
    Icon: Factory,
  },
  {
    title: "IT and Technology Services",
    text: "Talent acquisition strategies and retention frameworks for competitive tech talent markets and agile teams.",
    Icon: Monitor,
  },
  {
    title: "Healthcare and Life Sciences",
    text: "Credentialing support, regulatory compliance, and specialized recruitment for clinical and research roles.",
    Icon: Activity,
  },
  {
    title: "Logistics and Supply Chain",
    text: "Workforce scalability solutions and operational HR support for distribution and logistics operations.",
    Icon: Truck,
  },
  {
    title: "Retail and Consumer Businesses",
    text: "High-volume recruitment, seasonal workforce management, and frontline employee engagement strategies.",
    Icon: ShoppingBag,
  },
  {
    title: "Education and Training",
    text: "Faculty recruitment, institutional HR policies, and academic workforce development frameworks.",
    Icon: BookOpen,
  },
  {
    title: "Professional Services",
    text: "Consulting, legal, and financial services HR support including partnership structures and professional development.",
    Icon: Briefcase,
  },
  {
    title: "SMEs and Growing Enterprises",
    text: "Foundation-building HR solutions for emerging businesses establishing people processes and culture.",
    Icon: TrendingUp,
  },
];

const VALUE_ITEMS = [
  {
    title: "Industry-Aligned HR Strategy",
    text: "Strategic workforce planning that reflects sector benchmarks and competitive realities.",
    Icon: Layers,
  },
  {
    title: "Compliance Awareness",
    text: "Understanding of labor laws, industry regulations, and statutory requirements across jurisdictions.",
    Icon: ShieldCheck,
  },
  {
    title: "Role-Specific Talent Frameworks",
    text: "Job architecture and competency models designed for industry-specific roles and career paths.",
    Icon: Users,
  },
  {
    title: "Performance and Lifecycle Optimization",
    text: "End-to-end employee lifecycle management from onboarding through development and transitions.",
    Icon: Clock,
  },
];

const SERVICE_BLOCKS = [
  {
    title: "HR Consulting",
    text: "Strategic advisory services that address industry-specific workforce challenges, organizational design, and HR transformation initiatives.",
    cta: "Explore HR Consulting",
    service: "HR Consulting",
    Icon: Globe,
  },
  {
    title: "HR Services",
    text: "Operational HR support including payroll, compliance administration, and employee lifecycle management tailored to your sector.",
    cta: "Explore HR Services",
    service: "HR Consulting",
    Icon: Settings,
  },
  {
    title: "Recruitment Solutions",
    text: "Industry-specific talent acquisition with deep understanding of role requirements, market dynamics, and candidate expectations.",
    cta: "Explore Recruitment",
    service: "Recruitment & Staffing",
    Icon: UserPlus,
  },
];

export default function IndustriesClient() {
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
              Cross-Industry Expertise
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT_QUINT }}
              className="mt-5 font-heading text-[2.5rem] sm:text-[3.5rem] lg:text-[4rem] font-bold tracking-[-0.038em] leading-[1.08] text-brand-ink"
            >
              Industries We Serve
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_QUINT }}
              className="mt-6 max-w-2xl mx-auto text-[0.96875rem] sm:text-[1.0625rem] leading-[1.68] text-brand-inkMuted"
            >
              Virtus HR Solutions supports organizations across diverse industries with
              structured, compliant, and business-aligned HR solutions tailored to
              sector-specific workforce challenges.
            </motion.p>
          </div>
        </section>

        {/* Our Approach: Industry-Specific HR Solutions */}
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
                Our Approach
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                Industry-Specific HR Solutions
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Every industry faces unique workforce challenges. We bring specialized
                knowledge and adaptable frameworks to deliver HR solutions that align
                with your sector requirements.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {APPROACH_CARDS.map(({ title, text, Icon, surfaceClass }) => (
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

        {/* Sectors We Support: Comprehensive Industry Coverage */}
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
                Sectors We Support
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] text-brand-ink">
                Comprehensive Industry Coverage
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                From manufacturing floors to corporate offices, we provide HR expertise
                that understands the language and demands of your industry.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {INDUSTRY_CARDS.map(({ title, text, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className={`group rounded-[24px] bg-white border border-slate-200/75 p-6 shadow-sm flex flex-col justify-between transition-transform duration-300 ${
                    reducedMotion ? "" : "hover:-translate-y-1"
                  }`}
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center">
                      <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                    </div>
                    <h3 className="mt-5 font-heading text-[1.125rem] font-bold tracking-[-0.02em] text-brand-ink">
                      {title}
                    </h3>
                    <p className="mt-2 text-[0.875rem] leading-[1.62] text-brand-inkMuted">
                      {text}
                    </p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Our Value: How We Add Value Across Industries */}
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
                Our Value
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                How We Add Value Across Industries
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Regardless of sector, our approach combines strategic insight with
                practical execution to deliver measurable HR outcomes.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {VALUE_ITEMS.map(({ title, text, Icon }) => (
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

        {/* Consulting and Services Alignment */}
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
                Our Services
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] leading-[1.12] text-brand-ink">
                Consulting and Services Alignment
              </h2>
              <p className="mt-3.5 max-w-xl mx-auto text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Our core service offerings adapt to the specific needs and operational
                contexts of each industry we serve.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {SERVICE_BLOCKS.map(({ title, text, cta, service, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className={`group relative rounded-[24px] bg-white border border-slate-200/75 p-7 flex flex-col justify-between shadow-sm transition-transform duration-300 ${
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

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => openEnquiry(service)}
                      className="inline-flex items-center gap-1.5 text-[0.84375rem] font-semibold text-brand-ink group-hover:text-brand-primary transition-colors after:absolute after:inset-0"
                    >
                      <span>{cta}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </motion.article>
              ))}
            </motion.div>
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
              <h2 className="font-heading text-2xl sm:text-[2.125rem] font-bold tracking-[-0.025em] leading-[1.15] text-brand-ink">
                Partner with an HR Team That Understands Your Industry
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                Whether you operate in manufacturing, technology, healthcare, or any
                other sector, Virtus HR Solutions brings the expertise and adaptability
                to support your workforce goals.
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
