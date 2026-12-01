"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  Briefcase,
  ChevronDown,
  ExternalLink,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRight,
  Search,
  Shield,
  Sun,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { VirtusHexLogo } from "@/components/BrandMarks";
import { useAdminData } from "@/components/admin/AdminContext";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { formatCandidateLocation } from "@/components/admin/adminStyles";
import { logoutAction } from "@/lib/actions/authActions";
import { EASE_OUT_QUINT } from "@/lib/motion";
import type { AdminActivityItem } from "@/types/admin";

function getEmailInitials(email: string): string {
  const local = email.split("@")[0] ?? "";
  const segments = local.split(/[._-]+/).filter(Boolean);
  if (segments.length >= 2) {
    return `${segments[0][0]}${segments[1][0]}`.toUpperCase();
  }
  return local.slice(0, 2).toUpperCase() || "AD";
}

const DASHBOARD_LINKS = [
  {
    href: "/admin",
    label: "Analytics",
    icon: BarChart3,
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

const TEAM_NAV_LINK = {
  href: "/admin/team",
  label: "Team",
  icon: UsersRound,
  exact: false,
} as const;

function SidebarBody({
  pathname,
  collapsed,
  dashboardOpen,
  onToggleDashboard,
  onToggleCollapse,
  onNavigate,
  onRequestSignOut,
  isMobile = false,
}: {
  pathname: string;
  collapsed: boolean;
  dashboardOpen: boolean;
  onToggleDashboard: () => void;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  onRequestSignOut: () => void;
  isMobile?: boolean;
}) {
  const navLinks = [...DASHBOARD_LINKS, TEAM_NAV_LINK];
  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Top Brand + Collapse Control */}
        <div
          className={`flex items-center ${collapsed
              ? "flex-col gap-3 justify-center px-1"
              : "justify-between px-2"
            }`}
        >
          <Link
            href="/admin"
            onClick={onNavigate}
            title="VirtusHR Admin"
            className="flex items-center gap-[10px] group min-w-0"
          >
            <VirtusHexLogo className="w-[26px] h-[26px] shrink-0 transition-transform duration-200 group-hover:scale-105" />
            {!collapsed && (
              <span className="font-heading text-[17px] font-bold tracking-tight text-zinc-950 dark:text-white truncate">
                VirtusHR
              </span>
            )}
          </Link>

          {!isMobile && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors shrink-0"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-[15px] h-[15px]" />
              ) : (
                <PanelLeftClose className="w-[15px] h-[15px]" />
              )}
            </button>
          )}
        </div>

        {/* Section Label */}
        {!collapsed && (
          <p className="mt-7 px-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
            MAIN MENU
          </p>
        )}

        {/* Collapsible Dashboard Group */}
        <nav aria-label="Admin navigation" className={collapsed ? "mt-6" : "mt-2"}>
          {!collapsed ? (
            <div>
              <button
                type="button"
                aria-expanded={dashboardOpen}
                onClick={onToggleDashboard}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-semibold bg-zinc-200/75 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <LayoutGrid className="w-[15px] h-[15px] text-zinc-700 dark:text-zinc-300 shrink-0" />
                  <span>Dashboard</span>
                </span>
                <ChevronDown
                  className={`w-[14px] h-[14px] text-zinc-500 transition-transform duration-200 ${dashboardOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              {dashboardOpen && (
                <div className="mt-1.5 ml-3 pl-3 border-l border-zinc-200 dark:border-zinc-800 space-y-1">
                  {navLinks.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.exact
                      ? pathname === item.href
                      : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors border ${isActive
                            ? "border-zinc-900 bg-zinc-100 text-zinc-950 font-semibold dark:border-zinc-200 dark:bg-zinc-900 dark:text-white"
                            : "border-transparent font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200/50 dark:hover:bg-zinc-800/60"
                          }`}
                      >
                        <Icon className="w-[15px] h-[15px] shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              {navLinks.map((item) => {
                const Icon = item.icon;
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    title={item.label}
                    aria-label={item.label}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors border ${isActive
                        ? "border-zinc-900 bg-zinc-100 text-zinc-950 dark:border-zinc-200 dark:bg-zinc-900 dark:text-white"
                        : "border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70"
                      }`}
                  >
                    <Icon className="w-[17px] h-[17px]" />
                  </Link>
                );
              })}
            </div>
          )}
        </nav>
      </div>

      {/* Bottom Compact Utility Card (no duplicate email clutter) */}
      <div
        className={`mt-6 ${collapsed
            ? "flex flex-col items-center gap-2"
            : "rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/75 p-2 space-y-1"
          }`}
      >
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          title="View Live Site"
          aria-label="View Live Site"
          className={
            collapsed
              ? "w-10 h-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
              : "flex items-center justify-between px-2.5 py-2 rounded-lg text-[12.5px] font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          }
        >
          {!collapsed && <span>View Live Site</span>}
          <ExternalLink className="w-[14px] h-[14px] shrink-0 text-zinc-400 dark:text-zinc-500" />
        </a>

        <button
          type="button"
          onClick={onRequestSignOut}
          title="Sign Out"
          aria-label="Sign Out"
          className={
            collapsed
              ? "w-10 h-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
              : "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[12.5px] font-medium text-zinc-600 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/70 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
          }
        >
          {!collapsed && <span>Sign Out</span>}
          <LogOut className="w-[14px] h-[14px] shrink-0" />
        </button>
      </div>
    </div>
  );
}

function RoleMicroBadge({
  isSuperAdmin,
  className = "",
}: {
  isSuperAdmin: boolean;
  className?: string;
}) {
  if (isSuperAdmin) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium leading-none bg-indigo-50 text-indigo-600 border border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25 ${className}`.trim()}
      >
        <Shield className="w-[10px] h-[10px] shrink-0" aria-hidden="true" />
        <span>Super Admin</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-medium leading-none bg-zinc-100 text-zinc-600 border border-zinc-200 dark:bg-white/[0.06] dark:text-zinc-400 dark:border-white/[0.08] ${className}`.trim()}
    >
      Admin
    </span>
  );
}

function SignOutConfirmModal({
  isOpen,
  isSigningOut,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  isSigningOut: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSigningOut) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSigningOut, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signout-modal-title"
      aria-describedby="signout-modal-description"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSigningOut) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-slate-200 dark:border-zinc-800 max-w-sm w-full p-6 space-y-4">
        <div className="space-y-1.5">
          <h2
            id="signout-modal-title"
            className="font-heading text-base font-semibold text-zinc-950 dark:text-white"
          >
            Sign out of Admin Portal?
          </h2>
          <p
            id="signout-modal-description"
            className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed"
          >
            You will need to sign in again to access the dashboard and candidate data.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            disabled={isSigningOut}
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSigningOut}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSigningOut ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing out...</span>
              </>
            ) : (
              <span>Sign Out</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

interface AdminShellProps {
  children: React.ReactNode;
  adminEmail: string;
  recentActivity: AdminActivityItem[];
}

export default function AdminShell({
  children,
  adminEmail,
  recentActivity,
}: AdminShellProps) {
  const initials = getEmailInitials(adminEmail);
  const pathname = usePathname();
  const router = useRouter();
  const { candidates, recruiters, userRole } = useAdminData();
  const isSuperAdmin = userRole === "super_admin";
  const { theme, toggleTheme } = useAdminTheme();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [snapshotDrawerOpen, setSnapshotDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleConfirmSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await logoutAction();
    } catch {
      // Fall through to hard redirect so all cached Next.js route data is cleared
    } finally {
      window.location.href = "/admin/login";
    }
  };

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setSearchFocused(false);
  }, [pathname]);

  // Global Cmd+K / Ctrl+K focuses top search, Escape closes open menus/drawers.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (e.key === "Escape") {
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchFocused(false);
        setSnapshotDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Outside click handler for popovers and quick search.
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const newCandidates = useMemo(
    () => candidates.filter((c) => c.status === "New"),
    [candidates]
  );
  const newRequisitions = useMemo(
    () => recruiters.filter((r) => r.status === "New"),
    [recruiters]
  );
  const newItemCount = newCandidates.length + newRequisitions.length;

  const latestNewNotifications = useMemo(() => {
    const merged = [
      ...newCandidates.map((c) => ({
        id: `cand-${c.id}`,
        href: `/admin/candidates?q=${encodeURIComponent(c.fullName)}`,
        title: c.fullName,
        subtitle: `Candidate · ${c.currentJobTitle || c.industry}`,
        timeLabel: c.appliedDate,
        createdAt: c.createdAt ?? c.appliedDate,
      })),
      ...newRequisitions.map((r) => ({
        id: `req-${r.id}`,
        href: `/admin/recruiters?q=${encodeURIComponent(r.companyName)}`,
        title: r.companyName,
        subtitle: `Requisition · ${r.jobTitle}`,
        timeLabel: r.submittedDate,
        createdAt: r.createdAt ?? r.submittedDate,
      })),
    ];

    return merged
      .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
      .slice(0, 5);
  }, [newCandidates, newRequisitions]);

  const snapshot = useMemo(() => {
    const inReview = candidates.filter(
      (c) => c.status === "Reviewing" || c.status === "Interviewing"
    ).length;
    const shortlisted = candidates.filter((c) => c.status === "Shortlisted").length;
    const activeMandates = recruiters.filter((r) => r.status !== "Closed").length;

    const candDenom = candidates.length;
    const reqDenom = recruiters.length;

    return [
      {
        label: "New Candidates",
        count: newCandidates.length,
        pct: candDenom > 0 ? Math.round((newCandidates.length / candDenom) * 100) : 0,
        barClass: "bg-indigo-500",
      },
      {
        label: "In Review",
        count: inReview,
        pct: candDenom > 0 ? Math.round((inReview / candDenom) * 100) : 0,
        barClass: "bg-violet-500",
      },
      {
        label: "Shortlisted",
        count: shortlisted,
        pct: candDenom > 0 ? Math.round((shortlisted / candDenom) * 100) : 0,
        barClass: "bg-sky-500",
      },
      {
        label: "Active Mandates",
        count: activeMandates,
        pct: reqDenom > 0 ? Math.round((activeMandates / reqDenom) * 100) : 0,
        barClass: "bg-zinc-500 dark:bg-zinc-400",
      },
    ];
  }, [candidates, recruiters, newCandidates.length]);

  const searchMatches = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return [];

    const candHits = candidates
      .filter(
        (c) =>
          c.fullName.toLowerCase().includes(q) ||
          c.currentJobTitle.toLowerCase().includes(q) ||
          formatCandidateLocation(c).toLowerCase().includes(q) ||
          c.currentCityState.toLowerCase().includes(q) ||
          c.keySkills.some((s) => s.toLowerCase().includes(q))
      )
      .slice(0, 4)
      .map((c) => ({
        id: `c-${c.id}`,
        title: c.fullName,
        meta: `${c.currentJobTitle} · ${formatCandidateLocation(c)}`,
        badge: "Candidate",
        href: `/admin/candidates?q=${encodeURIComponent(c.fullName)}`,
      }));

    const reqHits = recruiters
      .filter(
        (r) =>
          r.companyName.toLowerCase().includes(q) ||
          r.jobTitle.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((r) => ({
        id: `r-${r.id}`,
        title: r.jobTitle,
        meta: `${r.companyName} · ${r.location}`,
        badge: "Requisition",
        href: `/admin/recruiters?q=${encodeURIComponent(r.jobTitle)}`,
      }));

    return [...candHits, ...reqHits].slice(0, 6);
  }, [quickSearch, candidates, recruiters]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    setSearchFocused(false);
    const targetRoute = pathname.startsWith("/admin/recruiters")
      ? "/admin/recruiters"
      : "/admin/candidates";
    router.push(`${targetRoute}?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="min-h-screen flex bg-[#F4F5F7] dark:bg-[#09090B] text-zinc-950 dark:text-zinc-100 p-2 sm:p-3 gap-2 sm:gap-3 transition-colors duration-200">
      {/* Desktop Collapsible Left Sidebar (sits directly on outer frame) */}
      <aside
        className={`hidden md:flex flex-col shrink-0 py-3 px-1.5 sticky top-2 sm:top-3 h-[calc(100vh-16px)] sm:h-[calc(100vh-24px)] overflow-y-auto subtle-scroll transition-[width] duration-200 ease-out ${sidebarCollapsed ? "w-[68px]" : "w-[240px]"
          }`}
      >
        <SidebarBody
          pathname={pathname}
          collapsed={sidebarCollapsed}
          dashboardOpen={dashboardOpen}
          onToggleDashboard={() => setDashboardOpen((prev) => !prev)}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          onRequestSignOut={() => setIsSignOutModalOpen(true)}
        />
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
              className="fixed inset-0 bg-zinc-950/40 dark:bg-black/65 backdrop-blur-[2px]"
            />
            <motion.aside
              data-lenis-prevent
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.26, ease: EASE_OUT_QUINT }}
              className="relative z-10 w-[252px] bg-[#F4F5F7] dark:bg-[#09090B] min-h-screen border-r border-zinc-200 dark:border-zinc-800 px-3 py-5 flex flex-col overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="self-end mb-2 p-1.5 rounded-lg text-zinc-500 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
              >
                <X className="w-[16px] h-[16px]" />
              </button>
              <SidebarBody
                pathname={pathname}
                collapsed={false}
                dashboardOpen={dashboardOpen}
                onToggleDashboard={() => setDashboardOpen((prev) => !prev)}
                onNavigate={() => setMobileMenuOpen(false)}
                onRequestSignOut={() => {
                  setMobileMenuOpen(false);
                  setIsSignOutModalOpen(true);
                }}
                isMobile
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Inset Panel */}
      <div className="flex-1 min-w-0 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] flex flex-col shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        {/* Top Header Bar Inside Main Panel */}
        <header className="h-[60px] px-4 sm:px-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0 sticky top-0 z-30 bg-white/95 dark:bg-[#111113]/95 backdrop-blur-sm rounded-t-2xl">
          {/* Left: Mobile Drawer Button + Search Bar */}
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-600 dark:text-zinc-300 shrink-0"
            >
              <Menu className="w-[16px] h-[16px]" />
            </button>

            <div ref={searchBoxRef} className="relative w-full max-w-[320px]">
              <form onSubmit={handleSearchSubmit}>
                <Search className="w-[14px] h-[14px] text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={quickSearch}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setQuickSearch(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search candidates, requisitions..."
                  aria-label="Search candidates and requisitions"
                  className="w-full h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 pl-9 pr-14 text-[12.5px] text-zinc-950 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-950 transition-colors"
                />
                <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[10px] font-medium text-zinc-400 dark:text-zinc-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                  ⌘K
                </kbd>
              </form>

              {searchFocused && quickSearch.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg p-1.5 z-40">
                  {searchMatches.length === 0 ? (
                    <p className="px-3 py-2 text-[12px] text-zinc-500 dark:text-zinc-400">
                      No matching candidates or requisitions
                    </p>
                  ) : (
                    searchMatches.map((hit) => (
                      <Link
                        key={hit.id}
                        href={hit.href}
                        onClick={() => {
                          setSearchFocused(false);
                          setQuickSearch("");
                        }}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-medium text-zinc-950 dark:text-zinc-100 truncate">
                            {hit.title}
                          </p>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            {hit.meta}
                          </p>
                        </div>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 shrink-0">
                          {hit.badge}
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Header Action Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* 1. Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              title={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-colors"
            >
              {theme === "dark" ? (
                <Sun className="w-[15px] h-[15px]" />
              ) : (
                <Moon className="w-[15px] h-[15px]" />
              )}
            </button>

            {/* 2. Pipeline Snapshot Slide-Over Toggle */}
            <button
              type="button"
              onClick={() => setSnapshotDrawerOpen((prev) => !prev)}
              aria-label="Toggle pipeline snapshot drawer"
              title="Pipeline Snapshot"
              className="relative w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-colors"
            >
              <PanelRight className="w-[15px] h-[15px]" />
              {newItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#4B4AEF] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {newItemCount > 99 ? "99+" : newItemCount}
                </span>
              )}
            </button>

            {/* 3. Notifications Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-expanded={notifOpen}
                aria-label="Toggle new queue notifications"
                className="relative w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-colors"
              >
                <Bell className="w-[15px] h-[15px]" />
                {newItemCount > 0 && (
                  <span className="w-[7px] h-[7px] rounded-full bg-rose-500 absolute top-1.5 right-1.5 ring-2 ring-white dark:ring-zinc-900" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[300px] rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-[0_14px_34px_-12px_rgba(22,24,34,0.16)] dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.7)] p-2 z-40">
                  <div className="px-2.5 py-2 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-zinc-950 dark:text-white">
                      New Queue Alerts
                    </span>
                    <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {newItemCount} New
                    </span>
                  </div>

                  {latestNewNotifications.length === 0 ? (
                    <p className="px-2.5 py-4 text-[12px] text-zinc-500 dark:text-zinc-400 text-center">
                      All candidates and requisitions reviewed
                    </p>
                  ) : (
                    <div className="py-1 space-y-0.5 max-h-[260px] overflow-y-auto subtle-scroll">
                      {latestNewNotifications.map((item) => (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => setNotifOpen(false)}
                          className="block px-2.5 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[12.5px] font-medium text-zinc-950 dark:text-zinc-100 truncate">
                              {item.title}
                            </p>
                            <span className="text-[10.5px] text-zinc-400 dark:text-zinc-500 shrink-0">
                              {item.timeLabel}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                            {item.subtitle}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 4. Admin Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-label="Admin profile menu"
                className="h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 pl-1.5 pr-2.5 flex items-center gap-2 transition-colors"
              >
                <span className="w-6 h-6 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-[#4B4AEF] dark:text-indigo-300 text-[10.5px] font-semibold flex items-center justify-center shrink-0">
                  {initials}
                </span>
                <span className="hidden lg:inline-block max-w-[160px] truncate text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200">
                  {adminEmail}
                </span>
                <RoleMicroBadge
                  isSuperAdmin={isSuperAdmin}
                  className="hidden sm:inline-flex shrink-0"
                />
                <ChevronDown
                  className={`w-[13px] h-[13px] text-zinc-400 transition-transform duration-150 ${profileOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-[236px] rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-[0_14px_34px_-12px_rgba(22,24,34,0.16)] dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.7)] p-1.5 z-40">
                  <div className="px-2.5 py-2 border-b border-zinc-100 dark:border-zinc-800 mb-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                        Signed in as
                      </p>
                      <RoleMicroBadge
                        isSuperAdmin={isSuperAdmin}
                        className="shrink-0"
                      />
                    </div>
                    <p
                      title={adminEmail}
                      className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate mt-1"
                    >
                      {adminEmail}
                    </p>
                  </div>

                  <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[12.5px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    <span>View Live Site</span>
                    <ExternalLink className="w-[13.5px] h-[13.5px] text-zinc-400" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setIsSignOutModalOpen(true);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[12.5px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <span>Sign Out</span>
                    <LogOut className="w-[13.5px] h-[13.5px]" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-7 py-5 lg:py-6">
          {children}
        </main>
      </div>

      {/* Toggleable Pipeline Snapshot Slide-Over Drawer */}
      <AnimatePresence>
        {snapshotDrawerOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Pipeline Snapshot and Recent Activity"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setSnapshotDrawerOpen(false)}
              className="fixed inset-0 bg-zinc-950/35 dark:bg-black/60 backdrop-blur-[2px]"
            />

            <motion.aside
              data-lenis-prevent
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.28, ease: EASE_OUT_QUINT }}
              className="relative z-10 w-80 max-w-full bg-white dark:bg-[#111113] h-full border-l border-zinc-200 dark:border-zinc-800 shadow-[0_20px_60px_-15px_rgba(22,24,34,0.2)] dark:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-[14.5px] font-semibold text-zinc-950 dark:text-white">
                    Pipeline Snapshot
                  </h2>
                  <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Live VirtusHR queue overview
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSnapshotDrawerOpen(false)}
                  aria-label="Close pipeline snapshot drawer"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-[16px] h-[16px]" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto subtle-scroll p-5 space-y-6">
                <div className="space-y-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
                  {snapshot.map((item) => (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="text-zinc-600 dark:text-zinc-400">
                          {item.label}
                        </span>
                        <span className="font-semibold text-zinc-950 dark:text-white tabular-nums">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-[4px] w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${item.barClass}`}
                          style={{
                            width:
                              item.count === 0
                                ? "0%"
                                : `${Math.max(item.pct, 10)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="font-heading text-[13.5px] font-semibold text-zinc-950 dark:text-white mb-4">
                    Recent Activity
                  </h3>
                  {recentActivity.length === 0 ? (
                    <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 py-1">
                      No recent pipeline activity yet
                    </p>
                  ) : (
                    <ul className="space-y-4">
                      {recentActivity.map((entry, idx) => (
                        <li
                          key={entry.id}
                          className="flex items-start gap-2.5"
                        >
                          <span
                            className={`w-[6px] h-[6px] rounded-full mt-[6px] shrink-0 ${idx === 0 || entry.category === "placement"
                                ? "bg-indigo-500"
                                : "bg-zinc-300 dark:bg-zinc-600"
                              }`}
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                              {entry.timeLabel}
                            </p>
                            <p className="text-[12.5px] leading-[1.45] text-zinc-700 dark:text-zinc-300 mt-0.5">
                              {entry.description}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <SignOutConfirmModal
        isOpen={isSignOutModalOpen}
        isSigningOut={isSigningOut}
        onClose={() => {
          if (!isSigningOut) setIsSignOutModalOpen(false);
        }}
        onConfirm={handleConfirmSignOut}
      />
    </div>
  );
}
