"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Mail, Phone } from "lucide-react";
import { VirtusHexLogo } from "@/components/BrandMarks";
import { SITE_INFO } from "@/data/siteData";

interface FooterProps {
  onOpenResume?: (defaultRole?: string) => void;
  footerRef?: React.RefObject<HTMLElement | null>;
  revealRef?: React.RefObject<HTMLDivElement | null>;
}

const CONSULTING_LINKS = [
  { label: "HR Strategy", href: "/hr-strategy-advisory" },
  { label: "Org Design", href: "/organizational-design" },
  { label: "Performance & KPIs", href: "/performance-management" },
  { label: "Policy & ESOP", href: "/esop-design-advisory" },
  { label: "Enquiry", href: "/contact" },
];

const SERVICE_LINKS = [
  { label: "Recruitment & Staffing", href: "/recruitment-staffing" },
  { label: "Hire from India", href: "/hire-from-india" },
  { label: "RPO Services", href: "/rpo-services" },
  { label: "Payroll & Compliance", href: "/payroll-and-compliance" },
  { label: "Employer Enquiry", href: "/hire-talent" },
];

const COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Virtus Advantage", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/resources" },
  { label: "Terms of Service", href: "/resources" },
];

const SOCIAL_LINKS = ["LinkedIn", "X", "Instagram", "YouTube"];

export default function Footer({
  footerRef,
  revealRef,
}: FooterProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const fallbackRevealRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: revealRef ?? fallbackRevealRef,
    offset: ["start end", "end end"],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], [12, 0]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.45, 1], [0.75, 0.94, 1]);
  const arcsY = useTransform(scrollYProgress, [0, 1], [20, 0]);

  return (
    <footer
      ref={footerRef}
      className="relative z-10 lg:fixed lg:bottom-0 lg:inset-x-0 lg:z-0 overflow-hidden bg-[#14151F] text-white"
    >
      {/* Solid indigo top border bar */}
      <div aria-hidden="true" className="relative z-10 h-[5px] w-full bg-brand-primary" />

      {/* Subtle ambient depth arcs and radial glow */}
      <motion.div
        aria-hidden="true"
        style={reducedMotion ? undefined : { y: arcsY }}
        className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      >
        <div
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 95%, rgba(75, 74, 239, 0.16), transparent 72%)",
          }}
          className="absolute inset-0"
        />
        <svg
          viewBox="0 0 1440 620"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
        >
          <circle
            cx="720"
            cy="610"
            r="350"
            stroke="#6366F1"
            strokeOpacity="0.14"
            strokeWidth="1.2"
          />
          <circle
            cx="720"
            cy="610"
            r="510"
            stroke="#6366F1"
            strokeOpacity="0.14"
            strokeWidth="1.2"
          />
          <circle
            cx="720"
            cy="610"
            r="670"
            stroke="#6366F1"
            strokeOpacity="0.11"
            strokeWidth="1.2"
          />
        </svg>
      </motion.div>

      <motion.div
        style={reducedMotion ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8"
      >
        {/* Middle Row — Brand & Contact + 4 Navigation Columns */}
        <div className="py-12 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <Link href="/#home" className="inline-flex items-center gap-2.5">
              <VirtusHexLogo className="w-8 h-8" />
              <span className="font-heading text-xl font-bold text-white">
                {SITE_INFO.name}
              </span>
            </Link>

            <div className="text-[0.84375rem] text-slate-400 leading-relaxed mt-5 space-y-1">
              <p>Siliguri Hub, West Bengal, India</p>
              <p>Kolkata Hub, West Bengal, India</p>
            </div>

            <div className="mt-5 flex flex-col items-start gap-2.5 text-[0.84375rem]">
              <a
                href={`tel:${SITE_INFO.phoneHref}`}
                className="inline-flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors duration-200"
              >
                <Phone className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                <span>{SITE_INFO.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${SITE_INFO.email}`}
                className="inline-flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors duration-200"
              >
                <Mail className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                <span>{SITE_INFO.email}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[0.84375rem] font-semibold text-white mb-4">
              HR Consulting
            </h3>
            <ul className="space-y-2.5">
              {CONSULTING_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-[0.8125rem] text-slate-400 hover:text-white transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[0.84375rem] font-semibold text-white mb-4">
              HR Services
            </h3>
            <ul className="space-y-2.5">
              {SERVICE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-[0.8125rem] text-slate-400 hover:text-white transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[0.84375rem] font-semibold text-white mb-4">
              Careers &amp; Hubs
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/work-in-india"
                  className="text-[0.8125rem] text-slate-400 hover:text-white transition-colors duration-200"
                >
                  Work in India
                </Link>
              </li>
              <li>
                <Link
                  href="/candidate-registration"
                  className="text-[0.8125rem] text-slate-400 hover:text-white transition-colors duration-200"
                >
                  Register as Candidate
                </Link>
              </li>
              <li>
                <a
                  href="#contact"
                  className="text-[0.8125rem] text-slate-400 hover:text-white transition-colors duration-200"
                >
                  Siliguri, WB
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  className="text-[0.8125rem] text-slate-400 hover:text-white transition-colors duration-200"
                >
                  Kolkata, WB
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[0.84375rem] font-semibold text-white mb-4">
              Company &amp; Legal
            </h3>
            <ul className="space-y-2.5">
              {COMPANY_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-[0.8125rem] text-slate-400 hover:text-white transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar — Social Links & Copyright */}
        <div className="py-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[0.78125rem] text-slate-400">
          <div className="flex items-center gap-6">
            {SOCIAL_LINKS.map((label) => (
              <a
                key={label}
                href="#contact"
                className="hover:text-white transition-colors duration-200"
              >
                {label}
              </a>
            ))}
          </div>
          <p>
            © 2026 {SITE_INFO.fullName} · {SITE_INFO.tagline}
          </p>
        </div>
      </motion.div>
    </footer>
  );
}
