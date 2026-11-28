"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import ScrollProgressIndicator from "@/components/ScrollProgressIndicator";
import Footer from "@/components/Footer";
import EnquiryModal from "@/components/EnquiryModal";
import ResumeModal from "@/components/ResumeModal";
import DottedIndiaMap from "@/components/DottedIndiaMap";
import { FloatingHex3D } from "@/components/BrandMarks";
import { GlowButton } from "@/components/ui/glow-button";
import { SITE_INFO } from "@/data/siteData";
import {
  EASE_OUT_QUINT,
  VIEWPORT_ONCE,
  cardItemVariant,
  fadeUpVariant,
  staggerContainer,
} from "@/lib/motion";

const ENQUIRY_TYPES = [
  "HR Consulting",
  "HR Services",
  "Recruitment",
  "General Enquiry",
];

const TRUST_ITEMS = [
  { text: "Prompt Response Within 1–2 Days", Icon: Clock },
  { text: "Direct Access to HR Professionals", Icon: User },
  { text: "Confidential and Secure Handling", Icon: ShieldCheck },
  { text: "No Obligation Initial Discussion", Icon: Check },
];

export default function ContactClient() {
  const reducedMotion = Boolean(useReducedMotion());

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryService, setEnquiryService] = useState("HR Consulting");

  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeRole, setResumeRole] = useState("General Candidate Registration");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [enquiryType, setEnquiryType] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !fullName.trim() ||
      !email.trim() ||
      !enquiryType ||
      !message.trim() ||
      !consent ||
      submitting
    ) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          enquiryType,
          message: message.trim(),
          consent,
        }),
      });

      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!res.ok || !data?.ok) {
        setSubmitError(
          data?.error ||
            "Could not send your enquiry right now. Please use Email or WhatsApp below."
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setSubmitError(
        "Network error while sending your enquiry. Please use Email or WhatsApp below."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formattedEnquiryBody = [
    `Hello Virtus HR Solutions,`,
    ``,
    `Name: ${fullName || "Not provided"}`,
    `Email: ${email || "Not provided"}`,
    `Phone: ${phone || "Not provided"}`,
    `Enquiry Type: ${enquiryType || "HR Consulting"}`,
    ``,
    `Message:`,
    message || "Please get in touch regarding our HR requirements.",
  ].join("\n");

  const whatsappUrl = `https://wa.me/${SITE_INFO.whatsappNumber}?text=${encodeURIComponent(
    formattedEnquiryBody
  )}`;

  const mailtoUrl = `mailto:${SITE_INFO.email}?subject=${encodeURIComponent(
    `[VirtusHR Enquiry] ${enquiryType || "General Enquiry"} — ${fullName || "Website Visitor"}`
  )}&body=${encodeURIComponent(formattedEnquiryBody)}`;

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
              Get in Touch
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT_QUINT }}
              className="mt-5 font-heading text-[2.5rem] sm:text-[3.5rem] lg:text-[4rem] font-bold tracking-[-0.038em] leading-[1.08] text-brand-ink"
            >
              Contact Virtus HR Solutions
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_QUINT }}
              className="mt-6 max-w-2xl mx-auto text-[0.96875rem] sm:text-[1.0625rem] leading-[1.68] text-brand-inkMuted"
            >
              Get in touch with our team to discuss HR consulting, services, or
              general enquiries. We are here to help your organization grow.
            </motion.p>
          </div>
        </section>

        {/* Contact Details + Enquiry Form */}
        <section className="py-12 sm:py-16 px-5 sm:px-8 bg-white">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: Contact Details */}
            <motion.aside
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="lg:col-span-5 space-y-6"
            >
              <div>
                <span className="inline-block rounded-full bg-brand-primarySoft px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                  Contact Details
                </span>
                <h2 className="mt-4 font-heading text-3xl sm:text-[2.25rem] font-bold tracking-[-0.03em] text-brand-ink">
                  Reach Out to Us
                </h2>
                <p className="mt-3 text-[0.9375rem] text-brand-inkMuted leading-relaxed">
                  We welcome enquiries from organizations looking for professional HR
                  support.
                </p>
              </div>

              <div className="space-y-3.5">
                <a
                  href={`mailto:${SITE_INFO.email}`}
                  className="flex items-start gap-4 rounded-2xl bg-brand-surface border border-slate-200/75 p-4 hover:border-brand-primary/40 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-primarySoft flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-brand-primary" strokeWidth={2} />
                  </div>
                  <div>
                    <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-brand-inkMuted">
                      Email
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold text-brand-ink group-hover:text-brand-primary transition-colors">
                      {SITE_INFO.email}
                    </span>
                  </div>
                </a>

                <a
                  href={`tel:${SITE_INFO.phoneHref}`}
                  className="flex items-start gap-4 rounded-2xl bg-brand-surface border border-slate-200/75 p-4 hover:border-brand-primary/40 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-primarySoft flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-brand-primary" strokeWidth={2} />
                  </div>
                  <div>
                    <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-brand-inkMuted">
                      Phone
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold text-brand-ink group-hover:text-brand-primary transition-colors">
                      {SITE_INFO.phoneDisplay}
                    </span>
                  </div>
                </a>

                <div className="flex items-start gap-4 rounded-2xl bg-brand-surface border border-slate-200/75 p-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-primarySoft flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-brand-primary" strokeWidth={2} />
                  </div>
                  <div>
                    <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-brand-inkMuted">
                      Office Location
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold text-brand-ink">
                      Siliguri, West Bengal, India
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold text-brand-ink">
                      Kolkata, West Bengal, India
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-2xl bg-brand-surface border border-slate-200/75 p-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-primarySoft flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-brand-primary" strokeWidth={2} />
                  </div>
                  <div>
                    <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-brand-inkMuted">
                      Business Hours
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold text-brand-ink">
                      Monday to Friday
                    </span>
                    <span className="block text-[0.8125rem] text-brand-inkMuted">
                      9:30 AM – 6:30 PM IST
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#EEF0FF] via-[#F5F6FF] to-white border border-indigo-100/90 p-5">
                <p className="text-[0.84375rem] text-brand-inkMuted leading-relaxed">
                  For detailed HR Consulting enquiries with specific requirements,
                  please use our dedicated form.
                </p>
                <button
                  type="button"
                  onClick={() => openEnquiry("HR Consulting")}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:text-brand-primaryHover transition-colors"
                >
                  <span>HR Consulting Enquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.aside>

            {/* Right: Send Us a Message Form */}
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              custom={0.08}
              className="lg:col-span-7 rounded-[28px] bg-brand-surface border border-slate-200/80 p-6 sm:p-9 shadow-sm"
            >
              {!submitted ? (
                <>
                  <h3 className="font-heading text-2xl font-bold tracking-[-0.02em] text-brand-ink">
                    Send Us a Message
                  </h3>
                  <p className="mt-1.5 text-[0.90625rem] text-brand-inkMuted">
                    Fill out the form below and our team will get back to you.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-7 space-y-6">
                    {/* Basic Details */}
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-brand-primary mb-3.5">
                        <User className="w-3.5 h-3.5" />
                        Basic Details
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="contact-full-name"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            Full Name *
                          </label>
                          <input
                            id="contact-full-name"
                            type="text"
                            required
                            autoComplete="name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="contact-email"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            Email Address *
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your.email@company.com"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="contact-phone"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            Phone Number
                          </label>
                          <input
                            id="contact-phone"
                            type="tel"
                            autoComplete="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91-XXXXX-XXXXX"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Enquiry Details */}
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-brand-primary mb-3.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        Enquiry Details
                      </span>
                      <div className="space-y-4">
                        <div>
                          <label
                            htmlFor="contact-enquiry-type"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            Enquiry Type *
                          </label>
                          <select
                            id="contact-enquiry-type"
                            required
                            value={enquiryType}
                            onChange={(e) => setEnquiryType(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:outline-none focus:border-brand-primary"
                          >
                            <option value="">Select Enquiry Type</option>
                            {ENQUIRY_TYPES.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="contact-message"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            Message / Requirement *
                          </label>
                          <textarea
                            id="contact-message"
                            required
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Please describe your requirement or question..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-primary resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Consent */}
                    <div className="flex items-start gap-2.5">
                      <input
                        id="contact-consent"
                        type="checkbox"
                        required
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                      />
                      <label
                        htmlFor="contact-consent"
                        className="text-[0.8125rem] text-brand-inkMuted leading-snug cursor-pointer"
                      >
                        I agree to be contacted by Virtus HR Solutions regarding this
                        enquiry.
                      </label>
                    </div>

                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-900"
                      >
                        <p className="font-medium">{submitError}</p>
                        <div className="mt-3 flex flex-wrap gap-2.5">
                          <a
                            href={mailtoUrl}
                            className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary hover:bg-brand-primaryHover text-white px-4 py-2 text-xs font-semibold transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            Send via Email
                          </a>
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-brand-ink px-4 py-2 text-xs font-semibold transition-colors"
                          >
                            Send via WhatsApp
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Submit */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                      <GlowButton
                        type="submit"
                        disabled={submitting}
                        trigger="hover"
                        colors={["#4B4AEF", "#8A89FF"]}
                        className={`group !bg-[#1C1D24] !px-7 !py-3.5 text-sm !font-semibold shadow-pill transition-transform duration-200 ${
                          reducedMotion ? "" : "hover:-translate-y-0.5"
                        }`}
                      >
                        <span>{submitting ? "Sending..." : "Submit Enquiry"}</span>
                        <Send className="w-4 h-4" />
                      </GlowButton>

                      <p className="inline-flex items-center gap-1.5 text-xs text-brand-inkMuted">
                        <Clock className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                        <span>Our team will respond within 1–2 business days.</span>
                      </p>
                    </div>
                  </form>
                </>
              ) : (
                <div className="py-10 text-center">
                  <div className="w-12 h-12 rounded-full bg-brand-primarySoft text-brand-primary flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="mt-4 font-heading text-2xl font-bold text-brand-ink">
                    Enquiry Submitted
                  </h3>
                  <p className="mt-2.5 text-sm text-brand-inkMuted max-w-md mx-auto leading-relaxed">
                    Thank you for contacting Virtus HR Solutions, {fullName}. Our team
                    will review your enquiry and respond within 1–2 business days.
                  </p>

                  <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-brand-primary hover:bg-brand-primaryHover text-white px-5 py-2.5 text-xs font-semibold transition-colors"
                    >
                      Message on WhatsApp
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFullName("");
                        setEmail("");
                        setPhone("");
                        setEnquiryType("");
                        setMessage("");
                        setConsent(false);
                      }}
                      className="rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-brand-ink px-5 py-2.5 text-xs font-semibold transition-colors"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {/* Why Contact Us: What to Expect */}
        <section className="py-12 sm:py-16 px-5 sm:px-8 bg-brand-surface border-t border-slate-200/60">
          <div className="max-w-[1320px] mx-auto">
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-2xl mx-auto text-center mb-10"
            >
              <span className="inline-block rounded-full bg-white border border-indigo-100/80 shadow-sm px-3.5 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-brand-primary uppercase">
                Why Contact Us
              </span>
              <h2 className="mt-4 font-heading text-3xl sm:text-[2.25rem] font-bold tracking-[-0.03em] text-brand-ink">
                What to Expect When You Reach Out
              </h2>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {TRUST_ITEMS.map(({ text, Icon }) => (
                <motion.div
                  key={text}
                  variants={cardItemVariant}
                  className="rounded-2xl bg-white border border-slate-200/75 p-6 flex items-center gap-4 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-primarySoft flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-brand-primary" strokeWidth={2} />
                  </div>
                  <span className="font-heading text-sm font-bold text-brand-ink leading-snug">
                    {text}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </div>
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
