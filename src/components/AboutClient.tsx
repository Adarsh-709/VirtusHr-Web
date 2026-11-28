"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import ScrollProgressIndicator from "@/components/ScrollProgressIndicator";
import CtaBanner from "@/components/CtaBanner";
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

const PILLARS = [
  {
    id: "mission",
    badge: "Our Mission",
    title: "Connecting Potential With Purpose",
    description:
      "Delivering structured HR consulting and transparent talent acquisition that empowers organizations and uplifts professionals across India.",
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
    Icon: Target,
    highlights: [
      "Ethical, merit-based candidate matching",
      "Strategic HR alignment for growing teams",
      "Long-term employer & candidate success",
    ],
  },
  {
    id: "vision",
    badge: "Our Vision",
    title: "A Trusted Benchmark in Indian HR",
    description:
      "Building India's most dependable bridge between ambitious enterprises and pre-vetted, career-ready talent across every major sector.",
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
    Icon: Compass,
    highlights: [
      "Pan-India sourcing from regional & metro hubs",
      "Modern, compliant workforce frameworks",
      "End-to-end advisory from startup to enterprise",
    ],
  },
  {
    id: "ethics",
    badge: "Ethical Standard",
    title: "Zero-Fee Candidate Protection",
    description:
      "Rooted in ILO-aligned fair recruitment principles—we never charge job seekers any placement fee and uphold strict data privacy.",
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
    Icon: ShieldCheck,
    highlights: [
      "100% zero-fee policy for all candidates",
      "GDPR-aligned candidate data handling",
      "Transparent terms & compliant onboarding",
    ],
  },
];

const HUBS = [
  {
    city: "Siliguri Hub",
    region: "North Bengal & Northeast Gateway",
    description:
      "Serving emerging regional enterprises, hospitality, logistics, and cross-border talent corridors with dedicated recruitment and HR advisory.",
  },
  {
    city: "Kolkata Hub",
    region: "Eastern India Commercial Center",
    description:
      "Partnering with technology, healthcare, finance, and manufacturing leaders across metro and pan-India operations.",
  },
];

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
        {/* About Hero */}
        <section
          style={{
            background:
              "linear-gradient(180deg, #DDE1FF 0%, #EBEEFF 38%, #F6F7FF 72%, #FFFFFF 100%)",
          }}
          className="relative overflow-hidden pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24 px-5 sm:px-8"
        >
          <DottedIndiaMap />

          {/* Subtle floating 3D hex accents matching Home Hero */}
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
              About VirtusHR
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT_QUINT }}
              className="mt-5 font-heading text-[2.5rem] sm:text-[3.5rem] lg:text-[4rem] font-bold tracking-[-0.038em] leading-[1.08] text-brand-ink"
            >
              Strength in People.
              <br />
              Built on Ethical HR.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_QUINT }}
              className="mt-6 max-w-2xl mx-auto text-[0.96875rem] sm:text-[1.0625rem] leading-[1.68] text-brand-inkMuted"
            >
              Virtus HR Solutions is a strategic human resources consulting and
              recruitment partner headquartered in West Bengal, connecting leading
              employers with dependable, pre-vetted talent across India.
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
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1C1D24] hover:bg-brand-primary px-8 py-4 text-[0.90625rem] font-semibold text-white shadow-[0_14px_28px_-12px_rgba(22,24,34,0.45)] transition-all duration-200 hover:-translate-y-0.5"
              >
                <Users className="w-4 h-4" />
                Partner With Us
              </button>
              <button
                type="button"
                onClick={() => openResume("General Candidate Registration")}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-white/85 hover:bg-white px-8 py-4 text-[0.90625rem] font-semibold text-brand-ink border border-brand-ink/75 hover:border-brand-primary hover:text-brand-primary transition-all duration-200 hover:-translate-y-0.5"
              >
                <Briefcase className="w-4 h-4" />
                Drop your resume
              </button>
            </motion.div>
          </div>
        </section>

        {/* Who We Are / Company Story Scaffold */}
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
                People-first advisory backed by structured execution
              </h2>
              <p className="mt-4 text-[0.96875rem] text-brand-inkMuted leading-[1.72]">
                From organizational design and compensation structuring to
                high-volume staffing and global &ldquo;Hire from India&rdquo;
                programs, we help businesses build resilient teams without
                compromising on fairness or compliance.
              </p>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-[1.72]">
                Every engagement is guided by transparency—giving employers
                dependable hiring velocity while ensuring every candidate is
                treated with dignity and zero placement fees.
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
                  The Virtus Advantage
                </span>
                <span className="rounded-full bg-brand-primarySoft text-brand-primary px-3 py-0.5 text-[0.6875rem] font-semibold">
                  At a Glance
                </span>
              </div>

              <ul className="mt-5 space-y-3.5">
                {[
                  {
                    icon: Award,
                    title: "Full-Spectrum HR Consulting",
                    detail: "Org design, KPIs, policy frameworks, and ESOP advisory",
                  },
                  {
                    icon: Users,
                    title: "Pre-Vetted Talent Network",
                    detail: "Structured screening across 7+ core industry verticals",
                  },
                  {
                    icon: ShieldCheck,
                    title: "ILO-Aligned Ethical Hiring",
                    detail: "Zero-fee candidate policy and GDPR-aligned privacy",
                  },
                  {
                    icon: Building2,
                    title: "Dedicated Regional Hubs",
                    detail: "On-ground presence in Siliguri and Kolkata, serving pan-India",
                  },
                ].map(({ icon: Icon, title, detail }) => (
                  <li
                    key={title}
                    className="flex items-start gap-3.5 rounded-2xl bg-white border border-slate-100 p-4 shadow-sm"
                  >
                    <div className="w-9 h-9 rounded-xl bg-brand-primarySoft flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-brand-primary" strokeWidth={2} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-brand-ink">{title}</h3>
                      <p className="text-[0.8125rem] text-brand-inkMuted mt-0.5">
                        {detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* Mission, Vision & Ethics Pastel Cards (matching ServicesSection) */}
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
                Our Foundation
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] leading-[1.12] text-brand-ink">
                Guided by Purpose &amp; Integrity
              </h2>
              <p className="mt-3.5 max-w-xl mx-auto text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Every partnership we build is anchored in clear values, measurable
                outcomes, and respect for the people behind every role.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
            >
              {PILLARS.map(({ id, badge, title, description, surfaceClass, Icon, highlights }) => (
                <motion.article
                  key={id}
                  variants={cardItemVariant}
                  className={`rounded-[26px] border pt-8 px-6 sm:px-7 pb-0 overflow-hidden flex flex-col justify-between transition-transform duration-300 ${surfaceClass} ${
                    reducedMotion ? "" : "hover:-translate-y-1"
                  }`}
                >
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-[0.6875rem] font-semibold text-brand-primary uppercase tracking-[0.06em]">
                      <Icon className="w-3.5 h-3.5" />
                      {badge}
                    </div>
                    <h3 className="mt-4 font-heading text-[1.3125rem] font-bold tracking-[-0.02em] text-brand-ink">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-[0.90625rem] leading-[1.65] text-brand-inkMuted">
                      {description}
                    </p>
                  </div>

                  <div className="bg-white rounded-t-2xl p-5 shadow-sm border border-white/80 mt-7">
                    <ul className="space-y-2.5">
                      {highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2.5 rounded-xl bg-brand-surface/80 border border-slate-100 px-3 py-2.5 text-[0.78125rem] font-semibold text-brand-ink"
                        >
                          <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Regional Hubs */}
        <section className="py-14 sm:py-16 px-5 sm:px-8 bg-white">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
            >
              <div>
                <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                  Our Presence
                </span>
                <h2 className="mt-3 font-heading text-3xl sm:text-[2.25rem] font-bold tracking-[-0.03em] text-brand-ink">
                  Rooted in West Bengal, Hiring Across India
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openEnquiry("Recruitment & Staffing")}
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:text-brand-primaryHover transition-colors self-start md:self-auto"
              >
                <span>Connect with our local teams</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {HUBS.map((hub) => (
                <motion.div
                  key={hub.city}
                  variants={fadeUpVariant}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT_ONCE}
                  className="rounded-[24px] bg-brand-surface border border-slate-200/75 p-7 sm:p-8"
                >
                  <div className="flex items-center gap-2.5 text-brand-primary text-xs font-semibold uppercase tracking-[0.08em]">
                    <MapPin className="w-4 h-4" />
                    <span>{hub.region}</span>
                  </div>
                  <h3 className="mt-3 font-heading text-2xl font-bold text-brand-ink">
                    {hub.city}
                  </h3>
                  <p className="mt-2.5 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                    {hub.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <CtaBanner onOpenEnquiry={openEnquiry} onOpenResume={openResume} />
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
