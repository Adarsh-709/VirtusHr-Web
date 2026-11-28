"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  CreditCard,
  Eye,
  Globe,
  Home,
  ShieldCheck,
  Sparkles,
  TrendingUp,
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
import { GlowButton } from "@/components/ui/glow-button";
import {
  EASE_OUT_QUINT,
  VIEWPORT_ONCE,
  cardItemVariant,
  fadeUpVariant,
  staggerContainer,
} from "@/lib/motion";

const OVERVIEW_CARDS = [
  {
    title: "Operational HR Support",
    text: "From recruitment to payroll, we handle the operational complexities of HR so you can concentrate on strategic business priorities.",
    Icon: Wrench,
    surfaceClass: "bg-[#FDECEF] border-[#F6D5DC]/75",
  },
  {
    title: "Compliance-Driven Execution",
    text: "Every service we deliver is aligned with statutory requirements and industry best practices, minimizing risk and ensuring peace of mind.",
    Icon: ShieldCheck,
    surfaceClass: "bg-[#EAF2FC] border-[#D4E4F8]/75",
  },
  {
    title: "Long-Term Partnership Approach",
    text: "We build lasting relationships with our clients, evolving our services as your business grows and your HR needs change.",
    Icon: Users,
    surfaceClass: "bg-[#E7F6F0] border-[#CEEADF]/75",
  },
];

const CORE_SERVICES = [
  {
    title: "Recruitment and Staffing",
    text: "End-to-end recruitment solutions from sourcing and screening to onboarding. We help you find the right talent for permanent, contract, and project-based roles across industries.",
    service: "Recruitment & Staffing",
    Icon: Users,
  },
  {
    title: "Hire from India",
    text: "Access skilled Indian professionals for your global operations. We facilitate compliant international hiring with comprehensive visa support and onboarding assistance.",
    service: "Hire from India",
    Icon: Globe,
  },
  {
    title: "Payroll and Compliance",
    text: "Accurate, timely payroll processing with full statutory compliance. We manage PF, ESI, TDS, and other regulatory requirements so you stay compliant without the complexity.",
    service: "Policy & Compliance",
    Icon: CreditCard,
  },
  {
    title: "RPO Services",
    text: "Recruitment Process Outsourcing that scales with your hiring needs. From high-volume recruitment to specialized talent acquisition, we act as an extension of your HR team.",
    service: "RPO Services",
    Icon: Activity,
  },
];

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Understand Business Needs",
    text: "We begin by understanding your organization, challenges, and goals.",
  },
  {
    step: "2",
    title: "Design HR Support Model",
    text: "We create a customized service framework aligned with your requirements.",
  },
  {
    step: "3",
    title: "Execute with Compliance",
    text: "We deliver services with precision, ensuring full regulatory compliance.",
  },
  {
    step: "4",
    title: "Ongoing Support",
    text: "Continuous support with regular reporting and process improvements.",
  },
];

const CLIENT_TYPES = [
  {
    title: "SMEs",
    text: "Small and medium enterprises seeking professional HR support",
    Icon: Home,
  },
  {
    title: "Growing Businesses",
    text: "Companies scaling operations and expanding their workforce",
    Icon: TrendingUp,
  },
  {
    title: "Large Enterprises",
    text: "Established corporations requiring specialized HR solutions",
    Icon: Briefcase,
  },
  {
    title: "Multi-Location Organizations",
    text: "Businesses with distributed teams across multiple locations",
    Icon: Globe,
  },
];

const WHY_ITEMS = [
  {
    title: "Experienced HR Professionals",
    text: "Our team brings deep expertise across industries and HR functions, delivering solutions grounded in practical experience.",
    Icon: Users,
  },
  {
    title: "Compliance-First Approach",
    text: "We prioritize regulatory compliance in everything we do, protecting your business from legal and financial risks.",
    Icon: ShieldCheck,
  },
  {
    title: "Scalable HR Delivery",
    text: "Our services grow with your business, providing flexible support that adapts to your evolving needs.",
    Icon: TrendingUp,
  },
  {
    title: "Transparent Processes",
    text: "Clear communication, regular reporting, and full visibility into our work ensure you stay informed at every step.",
    Icon: Eye,
  },
];

export default function HrServicesClient() {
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

          <div className="relative z-10 max-w-[900px] mx-auto text-center">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_QUINT }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-indigo-100/80 shadow-sm px-4 py-1.5 text-[0.71875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-primary" strokeWidth={2} />
              HR Services
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT_QUINT }}
              className="mt-5 font-heading text-[2.4rem] sm:text-[3.375rem] lg:text-[3.875rem] font-bold tracking-[-0.038em] leading-[1.08] text-brand-ink"
            >
              End-to-End HR Services for Growing Organizations
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_QUINT }}
              className="mt-6 max-w-2xl mx-auto text-[0.96875rem] sm:text-[1.0625rem] leading-[1.68] text-brand-inkMuted"
            >
              Virtus HR Solutions delivers reliable, compliant, and scalable HR
              services that support business growth.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT_QUINT }}
              className="mt-9 flex justify-center"
            >
              <GlowButton
                type="button"
                trigger="hover"
                colors={["#4B4AEF", "#8A89FF"]}
                onClick={() => openEnquiry("HR Consulting")}
                className={`group !bg-[#1C1D24] !px-8 !py-4 text-[0.90625rem] !font-semibold shadow-[0_14px_28px_-12px_rgba(22,24,34,0.45)] transition-transform duration-200 ${
                  reducedMotion ? "" : "hover:-translate-y-0.5"
                }`}
              >
                Talk to an HR Consultant
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </GlowButton>
            </motion.div>
          </div>
        </section>

        {/* Overview */}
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
                Overview
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.375rem] font-bold tracking-[-0.03em] text-brand-ink">
                HR Services That Drive Business Success
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We provide comprehensive HR support designed to streamline operations,
                ensure compliance, and enable your business to focus on growth.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {OVERVIEW_CARDS.map(({ title, text, Icon, surfaceClass }) => (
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

        {/* Core HR Services */}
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
                Our Services
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] text-brand-ink">
                Core HR Services
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                Comprehensive HR solutions tailored to meet the diverse needs of
                modern businesses.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {CORE_SERVICES.map(({ title, text, service, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className={`group relative rounded-[26px] bg-white border border-slate-200/75 p-7 sm:p-8 shadow-sm flex flex-col justify-between transition-transform duration-300 ${
                    reducedMotion ? "" : "hover:-translate-y-1"
                  }`}
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-brand-primarySoft flex items-center justify-center">
                      <Icon className="w-5 h-5 text-brand-primary" strokeWidth={2} />
                    </div>
                    <h3 className="mt-5 font-heading text-[1.375rem] font-bold tracking-[-0.02em] text-brand-ink">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-[0.9375rem] leading-[1.68] text-brand-inkMuted">
                      {text}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    {title === "Recruitment and Staffing" ||
                    title === "Hire from India" ||
                    title === "RPO Services" ? (
                      <Link
                        href={
                          title === "Recruitment and Staffing"
                            ? "/recruitment-staffing"
                            : title === "Hire from India"
                            ? "/hire-from-india"
                            : "/rpo-services"
                        }
                        className="inline-flex items-center gap-1.5 text-[0.84375rem] font-semibold text-brand-ink group-hover:text-brand-primary transition-colors after:absolute after:inset-0"
                      >
                        <span>Learn More</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openEnquiry(service)}
                        className="inline-flex items-center gap-1.5 text-[0.84375rem] font-semibold text-brand-ink group-hover:text-brand-primary transition-colors after:absolute after:inset-0"
                      >
                        <span>Learn More</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </button>
                    )}
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* How We Support Businesses */}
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
                How We Support Businesses
              </h2>
              <p className="mt-3.5 text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                A structured, transparent approach to delivering HR services that
                create real value.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {PROCESS_STEPS.map(({ step, title, text }) => (
                <motion.article
                  key={step}
                  variants={cardItemVariant}
                  className="rounded-[24px] bg-brand-surface border border-slate-200/75 p-6 flex flex-col"
                >
                  <div className="w-10 h-10 rounded-full bg-brand-primary text-white font-heading text-sm font-bold flex items-center justify-center shadow-pill">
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
                Our Clients
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] leading-[1.12] text-brand-ink">
                Who We Work With
              </h2>
              <p className="mt-3.5 max-w-xl mx-auto text-[0.96875rem] text-brand-inkMuted leading-relaxed">
                We partner with organizations of all sizes across diverse industries.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {CLIENT_TYPES.map(({ title, text, Icon }) => (
                <motion.article
                  key={title}
                  variants={cardItemVariant}
                  className="rounded-[22px] bg-white border border-slate-200/75 p-6 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-primarySoft flex items-center justify-center">
                    <Icon className="w-4 h-4 text-brand-primary" strokeWidth={2} />
                  </div>
                  <h3 className="mt-4 font-heading text-base font-bold text-brand-ink">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-[0.84375rem] text-brand-inkMuted leading-relaxed">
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
                We bring experience, integrity, and commitment to every client
                engagement.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {WHY_ITEMS.map(({ title, text, Icon }) => (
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

        {/* CTA Banner */}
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
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Simplify Operations
              </span>
              <h2 className="mt-4 font-heading text-2xl sm:text-[2.125rem] font-bold tracking-[-0.025em] leading-[1.15] text-brand-ink">
                Let Us Simplify Your HR Operations
              </h2>
              <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                Partner with Virtus HR Solutions for reliable, compliant, and scalable
                HR services that support your business growth.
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
