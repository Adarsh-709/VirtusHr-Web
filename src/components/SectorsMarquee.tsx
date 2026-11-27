"use client";

import { useReducedMotion } from "framer-motion";
import {
  Activity,
  BookOpen,
  Building2,
  DollarSign,
  Factory,
  Monitor,
  Truck,
} from "lucide-react";
import { INDUSTRIES, type IndustryItem } from "@/data/siteData";

interface SectorsMarqueeProps {
  onSelectIndustry: (industryName: string) => void;
}

function SectorIcon({ name }: { name: IndustryItem["iconName"] }) {
  const props = {
    className:
      "w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-brand-ink/70 group-hover:text-brand-primary transition-colors duration-200 shrink-0",
    strokeWidth: 1.85,
  };

  switch (name) {
    case "technology":
      return <Monitor {...props} />;
    case "healthcare":
      return <Activity {...props} />;
    case "manufacturing":
      return <Factory {...props} />;
    case "finance":
      return <DollarSign {...props} />;
    case "education":
      return <BookOpen {...props} />;
    case "logistics":
      return <Truck {...props} />;
    case "hospitality":
      return <Building2 {...props} />;
  }
}

function SectorButton({
  industry,
  onSelectIndustry,
  hiddenDuplicate = false,
}: {
  industry: IndustryItem;
  onSelectIndustry: (industryName: string) => void;
  hiddenDuplicate?: boolean;
}) {
  return (
    <button
      type="button"
      tabIndex={hiddenDuplicate ? -1 : undefined}
      onClick={() => onSelectIndustry(industry.name)}
      className="group inline-flex items-center gap-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40 rounded-md py-1"
    >
      <SectorIcon name={industry.iconName} />
      <span className="font-heading text-2xl sm:text-3xl lg:text-[2.15rem] font-bold tracking-[-0.03em] leading-none text-brand-ink/85 group-hover:text-brand-primary transition-colors duration-200 whitespace-nowrap">
        {industry.name}
      </span>
    </button>
  );
}

function SectorList({
  onSelectIndustry,
  hiddenDuplicate = false,
}: {
  onSelectIndustry: (industryName: string) => void;
  hiddenDuplicate?: boolean;
}) {
  return (
    <div
      aria-hidden={hiddenDuplicate || undefined}
      className="flex items-center shrink-0 gap-14 sm:gap-20 lg:gap-24 pr-14 sm:pr-20 lg:pr-24"
    >
      {INDUSTRIES.map((industry) => (
        <SectorButton
          key={industry.id}
          industry={industry}
          onSelectIndustry={onSelectIndustry}
          hiddenDuplicate={hiddenDuplicate}
        />
      ))}
    </div>
  );
}

export default function SectorsMarquee({
  onSelectIndustry,
}: SectorsMarqueeProps) {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="industries"
      className="py-10 sm:py-14 bg-white overflow-hidden"
    >
      <p className="text-xs sm:text-[0.8125rem] font-semibold tracking-[0.12em] uppercase text-brand-ink/80 text-center mb-9 px-4">
        Industries
        <span className="text-brand-ink/35 mx-1.5">|</span>
        Sectors we serve
      </p>

      {reducedMotion ? (
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-center gap-x-14 gap-y-6 sm:gap-x-20">
          {INDUSTRIES.map((industry) => (
            <SectorButton
              key={industry.id}
              industry={industry}
              onSelectIndustry={onSelectIndustry}
            />
          ))}
        </div>
      ) : (
        <div
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
          }}
          className="relative w-full overflow-hidden"
        >
          <div className="flex w-max sectors-marquee-track hover:[animation-play-state:paused]">
            <SectorList onSelectIndustry={onSelectIndustry} />
            <SectorList onSelectIndustry={onSelectIndustry} hiddenDuplicate />
          </div>
        </div>
      )}
    </section>
  );
}
