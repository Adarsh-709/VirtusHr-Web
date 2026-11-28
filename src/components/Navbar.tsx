"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { Briefcase, Menu, X } from "lucide-react";
import { VirtusHexLogo } from "@/components/BrandMarks";
import { NAV_LINKS, SITE_INFO } from "@/data/siteData";
import { EASE_OUT_QUINT } from "@/lib/motion";

interface NavbarProps {
  onOpenEnquiry: (defaultService?: string) => void;
}

export default function Navbar({ onOpenEnquiry }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const reducedMotion = Boolean(useReducedMotion());
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (mobileOpen) {
      setHidden(false);
    }

    if (latest < 60) {
      setScrolled(false);
      setHidden(false);
      return;
    }

    setScrolled(true);

    if (latest > 120 && !mobileOpen) {
      const prev = scrollY.getPrevious() ?? 0;
      const delta = latest - prev;
      if (delta > 6) {
        setHidden(true);
      } else if (delta < -4) {
        setHidden(false);
      }
    } else {
      setHidden(false);
    }
  });

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden && !mobileOpen ? "-100%" : "0%" }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { duration: 0.32, ease: EASE_OUT_QUINT }
      }
      className={`fixed top-0 inset-x-0 z-40 transition-[background-color,border-color,padding,box-shadow] duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-slate-200/80 py-3.5 shadow-[0_2px_16px_rgba(22,24,34,0.05)]"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-3 items-center">
        {/* Left: Brand Logo */}
        <Link href="/#home" className="inline-flex items-center gap-2.5 group justify-self-start">
          <VirtusHexLogo className="w-8 h-8 transition-transform duration-200 group-hover:scale-[1.04]" />
          <span className="font-heading text-[1.3125rem] font-bold tracking-[-0.025em] text-brand-ink">
            {SITE_INFO.name}
          </span>
        </Link>

        {/* Center: Clean 6-Link Navigation */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center justify-center gap-8 text-[0.90625rem] font-medium text-brand-ink/80"
        >
          {NAV_LINKS.map((link, idx) => {
            const isActive =
              (link.href === "/about" && pathname === "/about") ||
              (link.href === "/hr-services" && pathname === "/hr-services") ||
              (link.href === "/industries" && pathname === "/industries") ||
              (link.href === "/resources" && pathname === "/resources") ||
              (link.href === "/contact" && pathname === "/contact") ||
              (idx === 0 && pathname === "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors duration-200 hover:text-brand-primary ${
                  isActive ? "text-brand-primary font-semibold" : "text-brand-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Single Indigo Pill CTA (Exact Reference Match) */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => onOpenEnquiry("Recruitment & Staffing")}
            className="hidden md:inline-flex items-center gap-2 rounded-full bg-brand-primary hover:bg-brand-primaryHover text-white px-5 py-2.5 text-[0.84375rem] font-semibold shadow-pill transition-all duration-200 hover:-translate-y-0.5"
          >
            <Briefcase className="w-3.5 h-3.5" strokeWidth={2.2} />
            Hire a talent
          </button>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-300/80 bg-white/90 text-brand-ink hover:bg-white transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_OUT_QUINT }}
            className="lg:hidden absolute top-full inset-x-0 bg-white border-b border-slate-200 shadow-lg px-5 py-5"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-primarySoft hover:text-brand-primary transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenEnquiry("Recruitment & Staffing");
              }}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand-primary py-3 text-sm font-semibold text-white"
            >
              <Briefcase className="w-4 h-4" />
              Hire a talent
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
