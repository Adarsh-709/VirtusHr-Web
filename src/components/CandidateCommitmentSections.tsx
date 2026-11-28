"use client";

import type { ComponentType } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BadgeCheck,
  ClipboardCheck,
  Compass,
  ShieldCheck,
} from "lucide-react";

const BACKGROUND_MARQUEE_STATEMENTS = [
  "Verified employers only.",
  "Built on trust and integrity.",
  "Empower your career journey.",
  "Real roles, clear timelines.",
] as const;

const FOREGROUND_MARQUEE_STATEMENTS = [
  "Ethical recruitment practices.",
  "Transparent hiring process.",
  "No misleading job promises.",
  "Professional HR guidance.",
] as const;

interface CommitmentPillar {
  id: "ethical" | "transparent" | "honest" | "guidance";
  meta: string;
  title: string;
  description: string;
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  surfaceGradient: string;
}

const COMMITMENT_PILLARS: readonly CommitmentPillar[] = [
  {
    id: "ethical",
    meta: "01 • INTEGRITY",
    title: "Ethical Recruitment Practices",
    description:
      "Fair, unbiased candidate evaluation backed by strict confidentiality and respect for your privacy.",
    Icon: ShieldCheck,
    surfaceGradient:
      "bg-[linear-gradient(145deg,#F3F5FF_0%,#E8ECFF_58%,#F7F8FE_100%)]",
  },
  {
    id: "transparent",
    meta: "02 • CLARITY",
    title: "Transparent Hiring Process",
    description:
      "Clear hiring timelines, honest role expectations, and open communication at every stage.",
    Icon: ClipboardCheck,
    surfaceGradient:
      "bg-[linear-gradient(145deg,#F4F7FF_0%,#EAEEFF_52%,#F9FAFF_100%)]",
  },
  {
    id: "honest",
    meta: "03 • HONESTY",
    title: "No Misleading Job Promises",
    description:
      "Verified employer openings with accurate compensation details and zero false placement guarantees.",
    Icon: BadgeCheck,
    surfaceGradient:
      "bg-[linear-gradient(145deg,#EFF2FF_0%,#E9EDFF_56%,#F7F9FF_100%)]",
  },
  {
    id: "guidance",
    meta: "04 • SUPPORT",
    title: "Professional HR Guidance",
    description:
      "Dedicated recruiter feedback, interview readiness, and career-aligned placement support.",
    Icon: Compass,
    surfaceGradient:
      "bg-[linear-gradient(145deg,#F5F6FF_0%,#EBEEFF_54%,#FAFBFD_100%)]",
  },
];

function MarqueeStatementTrack({
  statements,
  repeatCount,
  hiddenDuplicate = false,
  wrap = false,
}: {
  statements: readonly string[];
  repeatCount: number;
  hiddenDuplicate?: boolean;
  wrap?: boolean;
}) {
  const repeated = Array.from({ length: repeatCount }, (_, groupIdx) =>
    statements.map((text, itemIdx) => ({
      key: `${groupIdx}-${itemIdx}-${text}`,
      text,
    }))
  ).flat();

  return (
    <div
      aria-hidden={hiddenDuplicate || undefined}
      className={
        wrap
          ? "flex flex-wrap items-center justify-center gap-y-2"
          : "flex items-center shrink-0"
      }
    >
      {repeated.map(({ key, text }) => (
        <span
          key={key}
          className="mx-8 whitespace-nowrap text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight"
        >
          {text}
        </span>
      ))}
    </div>
  );
}

function PillarArchitecturalBackdrop({
  id,
}: {
  id: CommitmentPillar["id"];
}) {
  switch (id) {
    case "ethical":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 240"
          fill="none"
          className="w-full h-full text-[#4B4AEF]/[0.11] transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
        >
          <circle cx="160" cy="120" r="78" stroke="currentColor" strokeWidth="1.25" />
          <circle
            cx="160"
            cy="120"
            r="56"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <line x1="36" y1="120" x2="284" y2="120" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "transparent":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 240"
          fill="none"
          className="w-full h-full text-[#4B4AEF]/[0.11] transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
        >
          <rect
            x="44"
            y="44"
            width="232"
            height="152"
            rx="16"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <line x1="44" y1="88" x2="276" y2="88" stroke="currentColor" strokeWidth="1" />
          <line x1="44" y1="152" x2="276" y2="152" stroke="currentColor" strokeWidth="1" />
          <line x1="160" y1="44" x2="160" y2="196" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "honest":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 240"
          fill="none"
          className="w-full h-full text-[#4B4AEF]/[0.11] transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
        >
          <circle cx="160" cy="120" r="82" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="160" cy="120" r="60" stroke="currentColor" strokeWidth="1" />
          <path
            d="M160 28V52M160 188V212M68 120H92M228 120H252"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
      );
    case "guidance":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 240"
          fill="none"
          className="w-full h-full text-[#4B4AEF]/[0.11] transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
        >
          <circle
            cx="160"
            cy="120"
            r="76"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="6 6"
          />
          <path
            d="M52 184L268 56"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <circle cx="160" cy="120" r="52" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
  }
}

function CommitmentVisualPanel({ pillar }: { pillar: CommitmentPillar }) {
  const { Icon, id, surfaceGradient } = pillar;

  return (
    <div
      className={`relative rounded-2xl overflow-hidden aspect-[4/3] border border-[#4B4AEF]/12 ${surfaceGradient} flex items-center justify-center`}
    >
      {/* Subtle Architectural Dot Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-65"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(75, 74, 239, 0.14) 1px, transparent 0)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Soft Centered Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[190px] h-[190px] rounded-full bg-[radial-gradient(circle,rgba(75,74,239,0.18)_0%,transparent_72%)] opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none"
      />

      {/* Hairline Pillar Geometry */}
      <div className="pointer-events-none absolute inset-0">
        <PillarArchitecturalBackdrop id={id} />
      </div>

      {/* Elevated Frosted White Icon Badge */}
      <div className="relative z-10 w-[72px] h-[72px] sm:w-[78px] sm:h-[78px] rounded-2xl bg-white/95 backdrop-blur-md border border-[#4B4AEF]/15 shadow-[0_14px_32px_-10px_rgba(75,74,239,0.24),0_2px_6px_rgba(22,24,42,0.04)] flex items-center justify-center transition-all duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-105 group-hover:shadow-[0_20px_38px_-10px_rgba(75,74,239,0.34)] motion-reduce:transition-none motion-reduce:transform-none">
        <Icon className="w-[32px] h-[32px] text-[#4B4AEF]" strokeWidth={1.75} />
      </div>
    </div>
  );
}

/**
 * High-impact crossed diagonal marquee transition followed by the
 * "Our Commitment" 4-column editorial section on `/candidate-registration`.
 */
export default function CandidateCommitmentSections() {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <>
      {/* 1. Crossed Diagonal Marquee Transition */}
      <section
        aria-label="Our hiring standards"
        className="relative w-full overflow-hidden bg-[linear-gradient(180deg,#F8F9FC_0%,#FAFBFD_45%,#FFFFFF_100%)] py-12 lg:py-16"
      >
        <div className="relative h-[150px] sm:h-[174px] lg:h-[196px] flex items-center justify-center">
          {/* Background Ribbon (-2.5deg, Light Indigo Tint, Left-to-Right) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none"
          >
            <div className="w-[116%] shrink-0 -rotate-[2.5deg] overflow-hidden bg-[#EEF2FF] border-y border-[#4B4AEF]/15 py-4 md:py-5 text-[#4B4AEF]">
              <div
                className={`flex items-center ${
                  reducedMotion
                    ? "mx-auto max-w-7xl flex-wrap justify-center px-6"
                    : "w-max diagonal-marquee-track-ltr"
                }`}
              >
                <MarqueeStatementTrack
                  statements={BACKGROUND_MARQUEE_STATEMENTS}
                  repeatCount={reducedMotion ? 1 : 2}
                  wrap={reducedMotion}
                />
                {!reducedMotion && (
                  <MarqueeStatementTrack
                    statements={BACKGROUND_MARQUEE_STATEMENTS}
                    repeatCount={2}
                    hiddenDuplicate
                  />
                )}
              </div>
            </div>
          </div>

          {/* Foreground Ribbon (+2.5deg, Solid Brand Indigo, Right-to-Left) */}
          <div className="relative z-10 w-[116%] shrink-0 rotate-[2.5deg] overflow-hidden bg-[#4B4AEF] py-4 md:py-5 text-white shadow-[0_18px_42px_-12px_rgba(75,74,239,0.52)]">
            <div
              className={`flex items-center ${
                reducedMotion
                  ? "mx-auto max-w-7xl flex-wrap justify-center px-6"
                  : "w-max diagonal-marquee-track-rtl"
              }`}
            >
              <MarqueeStatementTrack
                statements={FOREGROUND_MARQUEE_STATEMENTS}
                repeatCount={reducedMotion ? 1 : 2}
                wrap={reducedMotion}
              />
              {!reducedMotion && (
                <MarqueeStatementTrack
                  statements={FOREGROUND_MARQUEE_STATEMENTS}
                  repeatCount={2}
                  hiddenDuplicate
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. "Our Commitment" — 4-Column Editorial Card Section */}
      <section
        aria-labelledby="our-commitment-heading"
        className="bg-white py-12 lg:py-16 pb-20 lg:pb-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="inline-flex items-center gap-[8px] rounded-full bg-[#EEF0FF] border border-[#4B4AEF]/15 px-[14px] py-[6px] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#4B4AEF]">
              <ShieldCheck
                className="w-[14px] h-[14px] text-[#4B4AEF]"
                strokeWidth={2}
              />
              <span>OUR COMMITMENT</span>
            </span>

            <h2
              id="our-commitment-heading"
              className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] text-[#111322] mt-4"
            >
              Why Register With Us
            </h2>
          </div>

          <div className="mt-10 lg:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {COMMITMENT_PILLARS.map((pillar, index) => (
              <motion.article
                key={pillar.id}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.45,
                  delay: reducedMotion ? 0 : index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex flex-col bg-transparent"
              >
                <CommitmentVisualPanel pillar={pillar} />

                <p className="mt-4 text-xs font-semibold tracking-wider uppercase text-[#6D748B]">
                  {pillar.meta}
                </p>

                <h3 className="mt-1.5 font-heading text-lg font-semibold leading-snug text-[#161822]">
                  {pillar.title}
                </h3>

                <p className="mt-1.5 text-sm leading-relaxed text-[#525874]">
                  {pillar.description}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
