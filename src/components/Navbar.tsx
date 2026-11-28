"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { Briefcase, ChevronDown, Menu, X } from "lucide-react";
import { VirtusHexLogo } from "@/components/BrandMarks";
import { NAV_LINKS, SITE_INFO } from "@/data/siteData";
import { EASE_OUT_QUINT } from "@/lib/motion";

interface NavbarProps {
  onOpenEnquiry: (defaultService?: string) => void;
}

type DropdownKey = "/hr-consulting" | "/hr-services";

interface DropdownItem {
  label: string;
  href?: string;
  service?: string;
}

const DROPDOWN_MENUS: Record<DropdownKey, DropdownItem[]> = {
  "/hr-consulting": [
    { label: "HR Consulting Overview", href: "/hr-consulting" },
    { label: "HR Strategy & Advisory", href: "/hr-strategy-advisory" },
    { label: "Organizational Design", href: "/organizational-design" },
    { label: "Performance Management", href: "/performance-management" },
    { label: "Policy & Compliance Advisory", href: "/policy-compliance-advisory" },
    { label: "Employee Lifecycle Consulting", href: "/employee-lifecycle-consulting" },
    { label: "Training & Learning Solutions", href: "/training-learning-solutions" },
    { label: "Leadership Development & Coaching", href: "/leadership-development-coaching" },
    { label: "Compensation Restructuring", href: "/compensation-restructuring" },
    { label: "Total Rewards Design", href: "/total-rewards-design" },
    { label: "ESOP Design & Advisory", href: "/esop-design-advisory" },
    { label: "HR Technology & Automation Advisory", href: "/hr-technology-automation-advisory" },
    { label: "Payroll & Compliance Outsourcing", href: "/payroll-and-compliance" },
  ],
  "/hr-services": [
    { label: "HR Services Overview", href: "/hr-services" },
    { label: "Recruitment & Staffing", href: "/recruitment-staffing" },
    { label: "Hire from India", href: "/hire-from-india" },
    { label: "Payroll & Compliance", href: "/payroll-and-compliance" },
    { label: "RPO Services", href: "/rpo-services" },
    { label: "Employer Enquiry", service: "Recruitment & Staffing" },
  ],
};

const CONSULTING_ROUTES = new Set([
  "/hr-consulting",
  "/hr-strategy-advisory",
  "/organizational-design",
  "/performance-management",
  "/policy-compliance-advisory",
  "/employee-lifecycle-consulting",
  "/training-learning-solutions",
  "/leadership-development-coaching",
  "/compensation-restructuring",
  "/total-rewards-design",
  "/esop-design-advisory",
  "/hr-technology-automation-advisory",
]);

const SERVICES_ROUTES = new Set([
  "/hr-services",
  "/recruitment-staffing",
  "/hire-from-india",
  "/payroll-and-compliance",
  "/rpo-services",
]);

function isDropdownKey(href: string): href is DropdownKey {
  return href === "/hr-consulting" || href === "/hr-services";
}

export default function Navbar({ onOpenEnquiry }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey | null>(null);
  const [mobileDropdown, setMobileDropdown] = useState<DropdownKey | null>(null);
  const dropdownRefs = useRef<Partial<Record<DropdownKey, HTMLDivElement | null>>>({});
  const buttonRefs = useRef<Partial<Record<DropdownKey, HTMLButtonElement | null>>>({});
  const pathname = usePathname();
  const reducedMotion = Boolean(useReducedMotion());
  const { scrollY } = useScroll();

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
    setMobileDropdown(null);
  }, [pathname]);

  useEffect(() => {
    if (!openDropdown) return;

    const handlePointerDown = (e: PointerEvent) => {
      const container = dropdownRefs.current[openDropdown];
      if (container && !container.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const activeKey = openDropdown;
        setOpenDropdown(null);
        buttonRefs.current[activeKey]?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDropdown]);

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
        setOpenDropdown(null);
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
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 grid grid-cols-2 xl:grid-cols-[auto_1fr_auto] items-center gap-4">
        {/* Left: Brand Logo */}
        <Link href="/#home" className="inline-flex items-center gap-2.5 group justify-self-start">
          <VirtusHexLogo className="w-8 h-8 transition-transform duration-200 group-hover:scale-[1.04]" />
          <span className="font-heading text-[1.3125rem] font-bold tracking-[-0.025em] text-brand-ink">
            {SITE_INFO.name}
          </span>
        </Link>

        {/* Center: Clean Navigation */}
        <nav
          aria-label="Primary"
          className="hidden xl:flex items-center justify-center gap-5 2xl:gap-7 text-[0.90625rem] font-medium text-brand-ink/80"
        >
          {NAV_LINKS.map((link, idx) => {
            const isActive =
              (link.href === "/about" && pathname === "/about") ||
              (link.href === "/hr-consulting" && CONSULTING_ROUTES.has(pathname)) ||
              (link.href === "/hr-services" && SERVICES_ROUTES.has(pathname)) ||
              (link.href === "/industries" && pathname === "/industries") ||
              (link.href === "/resources" && pathname === "/resources") ||
              (link.href === "/contact" && pathname === "/contact") ||
              (idx === 0 && pathname === "/");

            if (isDropdownKey(link.href)) {
              const key = link.href;
              const isOpen = openDropdown === key;
              const items = DROPDOWN_MENUS[key];
              const menuWidth = key === "/hr-consulting" ? "w-72" : "w-60";

              return (
                <div
                  key={link.href}
                  ref={(el) => {
                    dropdownRefs.current[key] = el;
                  }}
                  className="relative"
                >
                  <button
                    ref={(el) => {
                      buttonRefs.current[key] = el;
                    }}
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() =>
                      setOpenDropdown((prev) => (prev === key ? null : key))
                    }
                    className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 transition-colors duration-200 hover:text-brand-primary ${
                      isActive || isOpen
                        ? "text-brand-primary font-semibold bg-brand-primarySoft/60"
                        : "text-brand-ink"
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { duration: 0.18, ease: EASE_OUT_QUINT }
                        }
                        className={`absolute left-1/2 -translate-x-1/2 top-full mt-3 ${menuWidth} max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl bg-white border border-slate-200/80 shadow-[0_18px_40px_-12px_rgba(22,24,34,0.16)] p-2 z-50`}
                      >
                        {items.map((item) =>
                          item.href ? (
                            <Link
                              key={item.label}
                              role="menuitem"
                              href={item.href}
                              onClick={() => setOpenDropdown(null)}
                              className={`block rounded-xl px-3.5 py-2.5 text-[0.84375rem] transition-colors ${
                                pathname === item.href
                                  ? "bg-brand-primarySoft text-brand-primary font-semibold"
                                  : "text-brand-ink font-medium hover:bg-brand-surface hover:text-brand-primary"
                              }`}
                            >
                              {item.label}
                            </Link>
                          ) : (
                            <button
                              key={item.label}
                              role="menuitem"
                              type="button"
                              onClick={() => {
                                setOpenDropdown(null);
                                onOpenEnquiry(item.service);
                              }}
                              className="w-full text-left block rounded-xl px-3.5 py-2.5 text-[0.84375rem] font-medium text-brand-inkMuted hover:bg-brand-surface hover:text-brand-primary transition-colors"
                            >
                              {item.label}
                            </button>
                          )
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap transition-colors duration-200 hover:text-brand-primary ${
                  isActive ? "text-brand-primary font-semibold" : "text-brand-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Single Indigo Pill CTA */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => onOpenEnquiry("Recruitment & Staffing")}
            className="hidden md:inline-flex items-center gap-2 rounded-full bg-brand-primary hover:bg-brand-primaryHover text-white px-5 py-2.5 text-[0.84375rem] font-semibold shadow-pill transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
          >
            <Briefcase className="w-3.5 h-3.5" strokeWidth={2.2} />
            Hire a talent
          </button>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-300/80 bg-white/90 text-brand-ink hover:bg-white transition-colors"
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
            className="xl:hidden absolute top-full inset-x-0 bg-white border-b border-slate-200 shadow-lg px-5 py-5 max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                if (isDropdownKey(link.href)) {
                  const key = link.href;
                  const isExpanded = mobileDropdown === key;
                  const items = DROPDOWN_MENUS[key];

                  return (
                    <div key={link.href} className="flex flex-col">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setMobileDropdown((prev) => (prev === key ? null : key))
                        }
                        className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-primarySoft hover:text-brand-primary transition-colors"
                      >
                        <span>{link.label}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="ml-3 pl-3 border-l border-slate-200 flex flex-col gap-1 my-1">
                          {items.map((item) =>
                            item.href ? (
                              <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="rounded-lg px-3 py-2 text-[0.8125rem] font-semibold text-brand-primary hover:bg-brand-primarySoft transition-colors"
                              >
                                {item.label}
                              </Link>
                            ) : (
                              <button
                                key={item.label}
                                type="button"
                                onClick={() => {
                                  setMobileOpen(false);
                                  onOpenEnquiry(item.service);
                                }}
                                className="text-left rounded-lg px-3 py-2 text-[0.8125rem] font-medium text-slate-600 hover:bg-brand-surface hover:text-brand-primary transition-colors"
                              >
                                {item.label}
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-primarySoft hover:text-brand-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenEnquiry("Recruitment & Staffing");
              }}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand-primary text-white px-5 py-3 text-sm font-semibold"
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
