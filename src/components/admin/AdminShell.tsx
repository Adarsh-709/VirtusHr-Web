"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Briefcase,
  ExternalLink,
  LayoutGrid,
  Menu,
  Users,
  X,
} from "lucide-react";
import { VirtusHexLogo } from "@/components/BrandMarks";
import { useAdminData } from "@/components/admin/AdminContext";
import { MOCK_ACTIVITY_FEED } from "@/data/mockAdminData";
import { EASE_OUT_QUINT } from "@/lib/motion";

const NAV_ITEMS = [
  {
    href: "/admin",
    label: "Overview",
    icon: LayoutGrid,
    exact: true,
  },
  {
    href: "/admin/candidates",
    label: "Candidates",
    icon: Users,
    exact: false,
  },
  {
    href: "/admin/recruiters",
    label: "Requisitions",
    icon: Briefcase,
    exact: false,
  },
] as const;

function SidebarNavContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      <div>
        {/* Minimal Brand Lockup */}
        <Link
          href="/admin"
          onClick={onNavigate}
          className="flex items-center gap-[10px] px-[8px] group"
        >
          <VirtusHexLogo className="w-[26px] h-[26px] shrink-0 transition-transform duration-200 group-hover:scale-105" />
          <span className="font-heading text-[17px] font-bold tracking-tight text-[#161822]">
            VirtusHR
          </span>
        </Link>

        {/* Airy Nav Links */}
        <nav
          className="mt-[40px] space-y-[6px]"
          aria-label="Admin navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center gap-[11px] px-[14px] py-[10px] rounded-xl text-[13.5px] transition-colors ${
                  isActive
                    ? "bg-[#F3F4FF] text-[#4B4AEF] font-semibold"
                    : "font-medium text-[#7C8299] hover:text-[#161822] hover:bg-[#F7F8FC]"
                }`}
              >
                <Icon
                  className={`w-[16px] h-[16px] shrink-0 ${
                    isActive ? "text-[#4B4AEF]" : "text-[#8E95AA]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Utility Link */}
      <div className="pt-[20px] border-t border-[#ECEEF4]">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-[12px] py-[8px] rounded-xl text-[13px] font-medium text-[#7C8299] hover:text-[#161822] hover:bg-[#F7F8FC] transition-colors"
        >
          <span>View Live Site</span>
          <ExternalLink className="w-[14px] h-[14px] text-[#9AA0B5] shrink-0" />
        </a>
      </div>
    </>
  );
}

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { candidates, recruiters } = useAdminData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const snapshot = useMemo(() => {
    const newCandidates = candidates.filter((c) => c.status === "New").length;
    const inReview = candidates.filter(
      (c) =>
        c.status === "Reviewing" ||
        c.status === "Shortlisted" ||
        c.status === "Interviewing"
    ).length;
    const activeMandates = recruiters.filter(
      (r) => r.status !== "Closed"
    ).length;

    const candDenom = Math.max(candidates.length, 1);
    const reqDenom = Math.max(recruiters.length, 1);

    return [
      {
        label: "New Candidates",
        count: newCandidates,
        pct: Math.round((newCandidates / candDenom) * 100),
        barClass: "bg-[#4B4AEF]",
      },
      {
        label: "In Review",
        count: inReview,
        pct: Math.round((inReview / candDenom) * 100),
        barClass: "bg-[#7D7FF6]",
      },
      {
        label: "Active Mandates",
        count: activeMandates,
        pct: Math.round((activeMandates / reqDenom) * 100),
        barClass: "bg-[#64748B]",
      },
    ];
  }, [candidates, recruiters]);

  return (
    <div className="min-h-screen flex bg-white text-[#161822]">
      {/* Desktop Minimal White Left Sidebar */}
      <aside className="w-[228px] bg-white border-r border-[#ECEEF4] px-[20px] py-[28px] hidden md:flex flex-col justify-between shrink-0 md:sticky md:top-0 md:h-screen">
        <SidebarNavContent pathname={pathname} />
      </aside>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#161822]/30 backdrop-blur-[2px]"
            />
            <motion.aside
              data-lenis-prevent
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.26, ease: EASE_OUT_QUINT }}
              className="relative z-10 w-[236px] bg-white min-h-screen border-r border-[#ECEEF4] px-[20px] py-[28px] flex flex-col justify-between overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="absolute top-[22px] right-[16px] p-[6px] rounded-lg text-[#8E95AA] hover:text-[#161822] hover:bg-[#F7F8FC]"
              >
                <X className="w-[16px] h-[16px]" />
              </button>
              <SidebarNavContent
                pathname={pathname}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Center Content Column */}
      <div className="flex-1 min-w-0 flex flex-col bg-white">
        {/* Mobile-only Header Bar */}
        <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#ECEEF4] px-[20px] py-[14px] flex items-center justify-between gap-[12px]">
          <Link href="/admin" className="flex items-center gap-[9px]">
            <VirtusHexLogo className="w-[24px] h-[24px] shrink-0" />
            <span className="font-heading text-[16px] font-bold tracking-tight text-[#161822]">
              VirtusHR
            </span>
          </Link>

          <div className="flex items-center gap-[10px]">
            <span className="inline-flex items-center gap-[6px] border border-[#ECEEF4] rounded-full py-[4px] pl-[5px] pr-[10px] text-[12px] font-medium text-[#161822]">
              <span className="w-[22px] h-[22px] rounded-full bg-[#F3F4FF] text-[#4B4AEF] text-[10px] font-semibold flex items-center justify-center">
                AT
              </span>
              Admin
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="w-[34px] h-[34px] rounded-lg border border-[#ECEEF4] flex items-center justify-center text-[#52586D] hover:bg-[#F7F8FC]"
            >
              <Menu className="w-[16px] h-[16px]" />
            </button>
          </div>
        </header>

        <main className="flex-1 min-w-0 bg-white px-[22px] sm:px-[32px] lg:px-[36px] py-[28px] lg:py-[32px]">
          {children}
        </main>
      </div>

      {/* Calm Right-Hand Utility Rail */}
      <aside className="w-[290px] border-l border-[#ECEEF4] bg-white px-[24px] py-[28px] hidden xl:flex flex-col shrink-0 xl:sticky xl:top-0 xl:h-screen xl:overflow-y-auto subtle-scroll">
        {/* Top Admin Profile Row */}
        <div className="flex items-center justify-between gap-[10px] relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Toggle activity notifications"
            className="w-[34px] h-[34px] rounded-full border border-[#ECEEF4] flex items-center justify-center text-[#7C8299] hover:text-[#161822] hover:bg-[#F7F8FC] transition-colors relative shrink-0"
          >
            <Bell className="w-[15px] h-[15px]" />
            <span className="w-[6px] h-[6px] rounded-full bg-[#4B4AEF] absolute top-[7px] right-[8px]" />
          </button>

          <div className="inline-flex items-center gap-[8px] border border-[#ECEEF4] rounded-full py-[5px] pl-[6px] pr-[12px]">
            <span className="w-[24px] h-[24px] rounded-full bg-[#F3F4FF] text-[#4B4AEF] text-[10.5px] font-semibold flex items-center justify-center shrink-0">
              AT
            </span>
            <span className="text-[13px] font-medium text-[#161822] whitespace-nowrap">
              Admin Team
            </span>
          </div>

          {notifOpen && (
            <div className="absolute left-0 top-[44px] w-full rounded-xl border border-[#ECEEF4] bg-white shadow-[0_12px_30px_-12px_rgba(22,24,34,0.14)] p-[12px] z-20">
              <p className="text-[12px] font-semibold text-[#161822]">
                All caught up
              </p>
              <p className="text-[11.5px] text-[#8E95AA] mt-[2px] leading-relaxed">
                {snapshot[0].count} new candidates and {snapshot[2].count}{" "}
                active client mandates in queue.
              </p>
            </div>
          )}
        </div>

        {/* Unboxed Pipeline Snapshot */}
        <div className="mt-[32px]">
          <div className="pb-[16px] border-b border-[#ECEEF4]">
            <h2 className="font-heading text-[13.5px] font-semibold text-[#161822]">
              Pipeline Snapshot
            </h2>
            <p className="text-[12px] text-[#9AA0B5] mt-[2px]">
              Live VirtusHR queue overview
            </p>
          </div>

          <div className="py-[20px] space-y-[16px] border-b border-[#ECEEF4]">
            {snapshot.map((item) => (
              <div key={item.label} className="space-y-[6px]">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="text-[#7C8299]">{item.label}</span>
                  <span className="font-semibold text-[#161822] tabular-nums">
                    {item.count}
                  </span>
                </div>
                <div className="h-[3px] w-full rounded-full bg-[#F1F3F9] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${item.barClass}`}
                    style={{ width: `${Math.max(item.pct, 14)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Calm Recent Activity Feed */}
          <div className="pt-[22px]">
            <h3 className="font-heading text-[13.5px] font-semibold text-[#161822] mb-[16px]">
              Recent Activity
            </h3>
            <ul className="space-y-[16px]">
              {MOCK_ACTIVITY_FEED.map((entry, idx) => (
                <li
                  key={entry.id}
                  className="flex items-start gap-[10px] relative"
                >
                  <span
                    className={`w-[6px] h-[6px] rounded-full mt-[6px] shrink-0 ${
                      idx === 0 || entry.category === "placement"
                        ? "bg-[#4B4AEF]"
                        : "bg-[#CBD1E1]"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#9AA0B5]">
                      {entry.timeLabel}
                    </p>
                    <p className="text-[12.5px] leading-[1.45] text-[#52586D] mt-[2px]">
                      {entry.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
