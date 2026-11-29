"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { ArrowRight, Briefcase, ThumbsUp, Users } from "lucide-react";
import DottedIndiaMap from "@/components/DottedIndiaMap";
import { FloatingHex3D } from "@/components/BrandMarks";
import { GlowButton } from "@/components/ui/glow-button";
import { EASE_OUT_QUINT } from "@/lib/motion";

interface HeroProps {
  onOpenResume: (defaultRole?: string) => void;
}

type HeroAudienceTab = "careers" | "hire";

interface HeroTabConfig {
  id: HeroAudienceTab;
  label: string;
  headlineTop: string;
  headlineBottom: string;
  subheadline: string;
  primaryLabel: string;
  secondaryLabel: string;
  secondaryHref: string;
}

const HERO_AUDIENCE_TABS: ReadonlyArray<HeroTabConfig> = [
  {
    id: "careers",
    label: "Career Opportunities",
    headlineTop: "Find Your Dream",
    headlineBottom: "Career in India",
    subheadline:
      "Explore exciting opportunities in India's rapidly growing economy. We connect talented professionals with leading employers across industries.",
    primaryLabel: "Drop your resume",
    secondaryLabel: "Apply for jobs",
    secondaryHref: "/candidate-registration",
  },
  {
    id: "hire",
    label: "Hire a Talent",
    headlineTop: "Access India's Best",
    headlineBottom: "Skilled Workforce",
    subheadline:
      "Partner with us to recruit exceptional talent from India. From IT professionals to healthcare workers, we deliver pre-vetted candidates ready to contribute.",
    primaryLabel: "Request Talent",
    secondaryLabel: "Learn more",
    secondaryHref: "#services",
  },
];

const tabContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.055,
    },
  },
  exit: {},
};

const reducedTabContainerVariants: Variants = {
  initial: {},
  animate: {},
  exit: {},
};

const tabItemVariants: Variants = {
  initial: (dir: number) => ({
    opacity: 0,
    x: dir * 14,
    y: 6,
    filter: "blur(3px)",
  }),
  animate: {
    opacity: 1,
    x: 0,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.42,
      ease: EASE_OUT_QUINT,
    },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir * -10,
    y: -4,
    filter: "blur(2px)",
    transition: {
      duration: 0.2,
      ease: EASE_OUT_QUINT,
    },
  }),
};

const reducedTabItemVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.18 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.18 },
  },
};

interface FloatingPortraitConfig {
  id: string;
  side: "left" | "right";
  src: string;
  alt: string;
  initials: string;
  bgColor: string;
  style: React.CSSProperties;
  sizePx: number;
  ringPx: number;
  parallaxDepth: number;
  floatRange: [number, number];
  floatDuration: number;
  enterDelay: number;
}

// Explicit pixel/percentage coordinates matching the Crafto reference hero composition
const PORTRAITS: FloatingPortraitConfig[] = [
  {
    id: "top-left",
    side: "left",
    src: "/images/seeker-1.png",
    alt: "Graduate job seeker",
    initials: "JS",
    bgColor: "#C7BCEE",
    style: { top: "10%", left: "22.5%" },
    sizePx: 110,
    ringPx: 7,
    parallaxDepth: 11,
    floatRange: [-5, 5],
    floatDuration: 6.2,
    enterDelay: 0.14,
  },
  {
    id: "top-right",
    side: "right",
    src: "/images/recruiter-1.png",
    alt: "Senior HR recruiter",
    initials: "HR",
    bgColor: "#DEC7A8",
    style: { top: "9%", right: "20.5%" },
    sizePx: 132,
    ringPx: 8,
    parallaxDepth: -13,
    floatRange: [6, -6],
    floatDuration: 7.0,
    enterDelay: 0.2,
  },
  {
    id: "mid-right",
    side: "right",
    src: "/images/recruiter-2.png",
    alt: "Talent acquisition lead",
    initials: "TL",
    bgColor: "#F9D65C",
    style: { top: "38%", right: "10%" },
    sizePx: 94,
    ringPx: 6,
    parallaxDepth: 9,
    floatRange: [-5, 5],
    floatDuration: 5.8,
    enterDelay: 0.28,
  },
  {
    id: "bottom-left-inner",
    side: "left",
    src: "/images/seeker-2.png",
    alt: "Career candidate",
    initials: "CT",
    bgColor: "#E4E6EC",
    style: { bottom: "17%", left: "22%" },
    sizePx: 108,
    ringPx: 7,
    parallaxDepth: -10,
    floatRange: [5, -5],
    floatDuration: 6.6,
    enterDelay: 0.24,
  },
  {
    id: "bottom-left-outer",
    side: "left",
    src: "/images/seeker-3.png",
    alt: "Graduate professional",
    initials: "GP",
    bgColor: "#F1ECE6",
    style: { bottom: "10%", left: "6.5%" },
    sizePx: 94,
    ringPx: 6,
    parallaxDepth: 13,
    floatRange: [-4, 4],
    floatDuration: 5.5,
    enterDelay: 0.32,
  },
  {
    id: "bottom-right-inner",
    side: "right",
    src: "/images/recruiter-3.png",
    alt: "Employer partner",
    initials: "EP",
    bgColor: "#F6A8C8",
    style: { bottom: "10%", right: "24%" },
    sizePx: 110,
    ringPx: 7,
    parallaxDepth: -11,
    floatRange: [5, -5],
    floatDuration: 7.2,
    enterDelay: 0.34,
  },
];

interface Point {
  x: number;
  y: number;
}

interface ConnectorPath {
  id: string;
  emblem: "left" | "right";
  start: Point;
  end: Point;
  d: string;
}

interface ConnectorState {
  width: number;
  height: number;
  lines: ConnectorPath[];
}

const CONNECTOR_LINKS: ReadonlyArray<{
  id: string;
  emblem: "left" | "right";
  portraitId: string;
  bend: number;
}> = [
  { id: "left-top-left", emblem: "left", portraitId: "top-left", bend: -0.18 },
  { id: "left-bottom-inner", emblem: "left", portraitId: "bottom-left-inner", bend: 0.16 },
  { id: "left-bottom-outer", emblem: "left", portraitId: "bottom-left-outer", bend: 0.14 },
  { id: "right-top-right", emblem: "right", portraitId: "top-right", bend: -0.11 },
  { id: "right-mid-right", emblem: "right", portraitId: "mid-right", bend: 0.16 },
  { id: "right-bottom-inner", emblem: "right", portraitId: "bottom-right-inner", bend: -0.18 },
];

interface AmbientParticleConfig {
  id: string;
  staticPosition: React.CSSProperties;
  sizePx: number;
  color: string;
  getTrajectory: (width: number, height: number) => {
    startX: number;
    endX: number;
    startY: number;
    endY: number;
  };
  duration: number;
  repeatDelay: number;
  delay: number;
}

const PARTICLE_EDGE_PAD = 16;

const AMBIENT_PARTICLES: AmbientParticleConfig[] = [
  {
    id: "p-top-down",
    staticPosition: { top: "24%", left: "16%" },
    sizePx: 6,
    color: "#686AF0",
    getTrajectory: (width, height) => ({
      startX: width * 0.16,
      endX: width * 0.16,
      startY: -PARTICLE_EDGE_PAD,
      endY: height + PARTICLE_EDGE_PAD,
    }),
    duration: 3.9,
    repeatDelay: 0.9,
    delay: -1.3,
  },
  {
    id: "p-bottom-up",
    staticPosition: { bottom: "22%", right: "18%" },
    sizePx: 4,
    color: "#4B4AEF",
    getTrajectory: (width, height) => ({
      startX: width * 0.82,
      endX: width * 0.82,
      startY: height + PARTICLE_EDGE_PAD,
      endY: -PARTICLE_EDGE_PAD,
    }),
    duration: 4.4,
    repeatDelay: 1.4,
    delay: -2.8,
  },
  {
    id: "p-diag-bl-tr",
    staticPosition: { top: "58%", left: "24%" },
    sizePx: 7.5,
    color: "#8A8CF2",
    getTrajectory: (width, height) => ({
      startX: width * 0.06,
      endX: width * 0.88,
      startY: height + PARTICLE_EDGE_PAD,
      endY: -PARTICLE_EDGE_PAD,
    }),
    duration: 5.1,
    repeatDelay: 0.7,
    delay: -1.9,
  },
  {
    id: "p-diag-tr-bl",
    staticPosition: { top: "28%", right: "28%" },
    sizePx: 10.5,
    color: "#9DA0F5",
    getTrajectory: (width, height) => ({
      startX: width + PARTICLE_EDGE_PAD,
      endX: width * 0.14,
      startY: height * 0.16,
      endY: height + PARTICLE_EDGE_PAD,
    }),
    duration: 5.8,
    repeatDelay: 1.7,
    delay: -3.6,
  },
];

function getStaticCenterRelativeToSection(
  el: HTMLElement | null,
  section: HTMLElement
): Point | null {
  if (!el || el.offsetWidth === 0 || el.offsetHeight === 0) return null;

  let left = 0;
  let top = 0;
  let current: HTMLElement | null = el;

  while (current && current !== section) {
    left += current.offsetLeft;
    top += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }

  if (current !== section) return null;

  return {
    x: left + el.offsetWidth / 2,
    y: top + el.offsetHeight / 2,
  };
}

function createCurvedPath(start: Point, end: Point, bend: number): string {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = midX + nx * len * bend;
  const cy = midY + ny * len * bend;
  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

function AvatarImage({
  src,
  alt,
  initials,
  className,
}: {
  src: string;
  alt: string;
  initials: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        aria-label={alt}
        className="w-full h-full flex items-center justify-center font-heading text-xs font-bold tracking-wider text-brand-ink/70 select-none"
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="eager"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function FloatingPortrait({
  item,
  smoothX,
  smoothY,
  reducedMotion,
  isActive,
  anchorRef,
}: {
  item: FloatingPortraitConfig;
  smoothX: ReturnType<typeof useSpring>;
  smoothY: ReturnType<typeof useSpring>;
  reducedMotion: boolean;
  isActive: boolean;
  anchorRef?: (el: HTMLDivElement | null) => void;
}) {
  const x = useTransform(smoothX, [-0.5, 0.5], [-item.parallaxDepth, item.parallaxDepth]);
  const y = useTransform(smoothY, [-0.5, 0.5], [-item.parallaxDepth, item.parallaxDepth]);

  return (
    <motion.div
      ref={anchorRef}
      style={{
        ...item.style,
        x: reducedMotion ? 0 : x,
        y: reducedMotion ? 0 : y,
      }}
      initial={{ opacity: 0, scale: 0.86 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.65, delay: item.enterDelay, ease: EASE_OUT_QUINT }}
      className="hidden lg:block absolute z-10 pointer-events-none select-none"
    >
      <motion.div
        initial={false}
        animate={{
          opacity: isActive ? 1 : 0.68,
          scale: reducedMotion ? 1 : isActive ? 1.02 : 0.985,
        }}
        transition={
          reducedMotion
            ? { duration: 0.15 }
            : { duration: 0.35, ease: EASE_OUT_QUINT }
        }
      >
        <motion.div
          animate={reducedMotion ? undefined : { y: item.floatRange }}
          transition={{
            duration: item.floatDuration,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
          style={{
            width: item.sizePx,
            height: item.sizePx,
            backgroundColor: item.bgColor,
            padding: item.ringPx,
          }}
          className="rounded-full bg-white shadow-portrait"
        >
          <div
            style={{ backgroundColor: item.bgColor }}
            className="w-full h-full rounded-full overflow-hidden"
          >
            <AvatarImage
              src={item.src}
              alt={item.alt}
              initials={item.initials}
              className="w-full h-full object-cover object-top"
            />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function FloatingBrandShape({
  variant,
  style,
  sizePx,
  rotate,
  depth,
  delay,
  smoothX,
  smoothY,
  reducedMotion,
  isActive,
  anchorRef,
}: {
  variant: "left" | "right";
  style: React.CSSProperties;
  sizePx: number;
  rotate: number;
  depth: number;
  delay: number;
  smoothX: ReturnType<typeof useSpring>;
  smoothY: ReturnType<typeof useSpring>;
  reducedMotion: boolean;
  isActive: boolean;
  anchorRef?: (el: HTMLDivElement | null) => void;
}) {
  const x = useTransform(smoothX, [-0.5, 0.5], [-depth, depth]);
  const y = useTransform(smoothY, [-0.5, 0.5], [-depth, depth]);

  return (
    <motion.div
      ref={anchorRef}
      style={{
        ...style,
        x: reducedMotion ? 0 : x,
        y: reducedMotion ? 0 : y,
      }}
      initial={{ opacity: 0, scale: 0.82, rotate: rotate - 8 }}
      animate={{ opacity: 1, scale: 1, rotate }}
      transition={{ duration: 0.72, delay, ease: EASE_OUT_QUINT }}
      className="hidden lg:block absolute z-10 pointer-events-none select-none"
    >
      <motion.div
        initial={false}
        animate={{
          opacity: isActive ? 1 : 0.68,
          scale: reducedMotion ? 1 : isActive ? 1.02 : 0.985,
        }}
        transition={
          reducedMotion
            ? { duration: 0.15 }
            : { duration: 0.35, ease: EASE_OUT_QUINT }
        }
      >
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : { y: [-6, 6], rotate: [rotate - 2, rotate + 2] }
          }
          transition={{
            duration: 7.4,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
          style={{ width: sizePx, height: sizePx }}
        >
          <FloatingHex3D variant={variant} className="w-full h-full" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function Hero({ onOpenResume }: HeroProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeTab, setActiveTab] = useState<HeroAudienceTab>("careers");
  const [direction, setDirection] = useState<1 | -1>(1);
  const currentTab =
    HERO_AUDIENCE_TABS.find((tab) => tab.id === activeTab) ??
    HERO_AUDIENCE_TABS[0];
  const activeSide: "left" | "right" =
    activeTab === "careers" ? "left" : "right";

  const handleSelectTab = (nextTab: HeroAudienceTab) => {
    if (nextTab === activeTab) return;
    setDirection(nextTab === "hire" ? 1 : -1);
    setActiveTab(nextTab);
  };

  const containerVariants = reducedMotion
    ? reducedTabContainerVariants
    : tabContainerVariants;
  const itemVariants = reducedMotion ? reducedTabItemVariants : tabItemVariants;
  const heroRef = useRef<HTMLElement>(null);
  const networkRef = useRef<HTMLDivElement>(null);
  const portraitRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const emblemRefs = useRef<Record<"left" | "right", HTMLDivElement | null>>({
    left: null,
    right: null,
  });
  const [connectors, setConnectors] = useState<ConnectorState>({
    width: 0,
    height: 0,
    lines: [],
  });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const networkY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const networkOpacity = useTransform(scrollYProgress, [0.55, 1], [1, 0.25]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 52, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 52, damping: 24, mass: 0.6 });

  useEffect(() => {
    const networkContainer = networkRef.current;
    if (!networkContainer) return;

    const updateConnectors = () => {
      const width = networkContainer.clientWidth;
      const height = networkContainer.clientHeight;
      const leftCenter = getStaticCenterRelativeToSection(
        emblemRefs.current.left,
        networkContainer
      );
      const rightCenter = getStaticCenterRelativeToSection(
        emblemRefs.current.right,
        networkContainer
      );

      const lines: ConnectorPath[] = [];
      for (const link of CONNECTOR_LINKS) {
        const start = link.emblem === "left" ? leftCenter : rightCenter;
        const end = getStaticCenterRelativeToSection(
          portraitRefs.current[link.portraitId],
          networkContainer
        );
        if (!start || !end) continue;
        lines.push({
          id: link.id,
          emblem: link.emblem,
          start,
          end,
          d: createCurvedPath(start, end, link.bend),
        });
      }

      setConnectors((prev) => {
        if (
          prev.width === width &&
          prev.height === height &&
          prev.lines.length === lines.length &&
          prev.lines.every((line, idx) => line.d === lines[idx]?.d)
        ) {
          return prev;
        }
        return { width, height, lines };
      });
    };

    updateConnectors();

    const observer = new ResizeObserver(() => {
      updateConnectors();
    });
    observer.observe(networkContainer);

    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={heroRef}
      id="home"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        background:
          "linear-gradient(180deg, #DDE1FF 0%, #EBEEFF 38%, #F6F7FF 70%, #FFFFFF 96%, #FFFFFF 100%)",
      }}
      className="relative min-h-[700px] lg:min-h-screen w-full overflow-hidden flex items-center justify-center pt-24 pb-10 lg:pb-12"
    >
      {/* Hero background image */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      >
        <img
          src="/images/hero-bg.jpg"
          alt=""
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
        <div
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0) 0%, #FFFFFF 100%)",
          }}
          className="absolute inset-x-0 bottom-0 h-20"
        />
      </div>

      {/* Fine-grained dotted India map */}
      <DottedIndiaMap />

      {/* Lightweight continuous ambient particle dots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden z-[6]"
      >
        {AMBIENT_PARTICLES.map((dot) => {
          if (reducedMotion) {
            return (
              <span
                key={dot.id}
                style={{
                  ...dot.staticPosition,
                  width: dot.sizePx,
                  height: dot.sizePx,
                  backgroundColor: dot.color,
                  opacity: 0.55,
                }}
                className="absolute rounded-full"
              />
            );
          }

          if (connectors.width <= 0 || connectors.height <= 0) {
            return null;
          }

          const { startX, endX, startY, endY } = dot.getTrajectory(
            connectors.width,
            connectors.height
          );
          const isVertical = startX === endX;

          return (
            <motion.span
              key={dot.id}
              style={{
                top: 0,
                left: isVertical ? startX : 0,
                width: dot.sizePx,
                height: dot.sizePx,
                backgroundColor: dot.color,
              }}
              animate={{
                ...(isVertical ? {} : { x: [startX, endX] }),
                y: [startY, endY],
                opacity: [0, 0.75, 0.75, 0],
              }}
              transition={{
                ...(isVertical
                  ? {}
                  : {
                      x: {
                        duration: dot.duration,
                        delay: dot.delay,
                        repeat: Infinity,
                        repeatDelay: dot.repeatDelay,
                        ease: "linear",
                      },
                    }),
                y: {
                  duration: dot.duration,
                  delay: dot.delay,
                  repeat: Infinity,
                  repeatDelay: dot.repeatDelay,
                  ease: "linear",
                },
                opacity: {
                  duration: dot.duration,
                  delay: dot.delay,
                  repeat: Infinity,
                  repeatDelay: dot.repeatDelay,
                  ease: "linear",
                  times: [0, 0.08, 0.92, 1],
                },
              }}
              className="absolute rounded-full will-change-transform"
            />
          );
        })}
      </div>

      {/* Connected Virtus-to-people network (drifts smoothly downward on scroll) */}
      <motion.div
        ref={networkRef}
        style={reducedMotion ? undefined : { y: networkY, opacity: networkOpacity }}
        className="pointer-events-none absolute inset-0 z-10"
      >
        {/* Subtle Virtus-to-people connector curves (Desktop) */}
        {connectors.width > 0 && connectors.height > 0 && connectors.lines.length > 0 && (
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${connectors.width} ${connectors.height}`}
            className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full z-[5]"
          >
            <defs>
              {connectors.lines.map((line) => (
                <linearGradient
                  key={line.id}
                  id={`connector-grad-${line.id}`}
                  gradientUnits="userSpaceOnUse"
                  x1={line.start.x}
                  y1={line.start.y}
                  x2={line.end.x}
                  y2={line.end.y}
                >
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#A5A8F5" />
                </linearGradient>
              ))}
            </defs>

            {connectors.lines.map((line) => {
              const isLineActive = line.emblem === activeSide;
              return (
                <motion.path
                  key={line.id}
                  d={line.d}
                  fill="none"
                  stroke={`url(#connector-grad-${line.id})`}
                  strokeLinecap="round"
                  initial={
                    reducedMotion
                      ? false
                      : {
                          pathLength: 0,
                          opacity: 0,
                          strokeOpacity: isLineActive ? 0.62 : 0.32,
                          strokeWidth: isLineActive ? 1.55 : 1.25,
                        }
                  }
                  animate={{
                    pathLength: 1,
                    opacity: 1,
                    strokeOpacity: isLineActive ? 0.62 : 0.32,
                    strokeWidth: isLineActive ? 1.55 : 1.25,
                  }}
                  transition={
                    reducedMotion
                      ? { duration: 0.15 }
                      : {
                          pathLength: {
                            duration: 0.9,
                            delay: 0.35,
                            ease: EASE_OUT_QUINT,
                          },
                          opacity: {
                            duration: 0.9,
                            delay: 0.35,
                            ease: EASE_OUT_QUINT,
                          },
                          strokeOpacity: {
                            duration: 0.35,
                            ease: EASE_OUT_QUINT,
                          },
                          strokeWidth: {
                            duration: 0.35,
                            ease: EASE_OUT_QUINT,
                          },
                        }
                  }
                />
              );
            })}
          </svg>
        )}

        {/* 6 Floating Portraits (Desktop) */}
        {PORTRAITS.map((item) => (
          <FloatingPortrait
            key={item.id}
            item={item}
            smoothX={smoothX}
            smoothY={smoothY}
            reducedMotion={reducedMotion}
            isActive={item.side === activeSide}
            anchorRef={(el) => {
              portraitRefs.current[item.id] = el;
            }}
          />
        ))}

        {/* 2 Floating 3D Indigo Hex Emblems (Exact Reference Placement) */}
        <FloatingBrandShape
          variant="left"
          style={{ top: "32%", left: "9.5%" }}
          sizePx={92}
          rotate={-14}
          depth={16}
          delay={0.26}
          smoothX={smoothX}
          smoothY={smoothY}
          reducedMotion={reducedMotion}
          isActive={activeSide === "left"}
          anchorRef={(el) => {
            emblemRefs.current.left = el;
          }}
        />
        <FloatingBrandShape
          variant="right"
          style={{ bottom: "19%", right: "4.8%" }}
          sizePx={138}
          rotate={12}
          depth={-15}
          delay={0.36}
          smoothX={smoothX}
          smoothY={smoothY}
          reducedMotion={reducedMotion}
          isActive={activeSide === "right"}
          anchorRef={(el) => {
            emblemRefs.current.right = el;
          }}
        />
      </motion.div>

      {/* Center Content Stack */}
      <div className="relative z-20 w-full max-w-[860px] mx-auto px-5 sm:px-6 text-center flex flex-col items-center">
        {/* Clean Mobile / Tablet Avatar Strip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_QUINT }}
          className="flex lg:hidden items-center -space-x-2.5 mb-6"
        >
          {PORTRAITS.slice(0, 4).map((p) => (
            <div
              key={p.id}
              style={{ backgroundColor: p.bgColor }}
              className="w-11 h-11 rounded-full p-0.5 ring-2 ring-white shadow-sm overflow-hidden"
            >
              <AvatarImage
                src={p.src}
                alt={p.alt}
                initials={p.initials}
                className="w-full h-full object-cover object-top rounded-full"
              />
            </div>
          ))}
        </motion.div>

        {/* Interactive Audience Tab Switcher */}
        <motion.div
          role="tablist"
          aria-label="Hero audience mode"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05, ease: EASE_OUT_QUINT }}
          className="inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-sm p-1.5 border border-white shadow-[0_6px_20px_-10px_rgba(30,34,80,0.16)] mb-7"
        >
          {HERO_AUDIENCE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`hero-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls="hero-audience-panel"
                onClick={() => handleSelectTab(tab.id)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault();
                    handleSelectTab(
                      activeTab === "careers" ? "hire" : "careers"
                    );
                  }
                }}
                className={`relative rounded-full px-4 py-1.5 text-[0.6875rem] sm:text-[0.71875rem] font-bold tracking-[0.06em] uppercase whitespace-nowrap cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50 ${
                  isActive
                    ? "text-white"
                    : "text-brand-ink/75 hover:text-brand-ink"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="heroAudienceTab"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { duration: 0.38, ease: EASE_OUT_QUINT }
                    }
                    className="absolute inset-0 rounded-full bg-brand-primary"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </motion.div>

        {/* Locked-height container preventing Hero layout jump during tab transitions */}
        <div className="w-full min-h-[24.5rem] sm:min-h-[20.5rem] lg:min-h-[22rem] flex flex-col items-center justify-start">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={currentTab.id}
              id="hero-audience-panel"
              role="tabpanel"
              aria-labelledby={`hero-tab-${currentTab.id}`}
              custom={direction}
              variants={containerVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center w-full"
            >
              {/* Bold 2-Line Editorial Headline (Exact Reference Weight & Proportions) */}
              <motion.h1
                custom={direction}
                variants={itemVariants}
                className="font-heading text-[2.75rem] sm:text-[3.625rem] lg:text-[4.25rem] font-bold tracking-[-0.038em] leading-[1.06] text-brand-ink min-h-[2.12em]"
              >
                {currentTab.headlineTop}
                <br />
                {currentTab.headlineBottom}
              </motion.h1>

              {/* Clean Subheadline with consistent height across tabs */}
              <motion.p
                custom={direction}
                variants={itemVariants}
                className="mt-6 max-w-[35rem] min-h-[6.5rem] sm:min-h-[5.4rem] text-[0.96875rem] sm:text-[1.0625rem] leading-[1.65] text-brand-inkMuted"
              >
                {currentTab.subheadline}
              </motion.p>

              {/* Dual Pill Buttons — Solid Charcoal + Clean Outlined */}
              <motion.div
                custom={direction}
                variants={itemVariants}
                className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
              >
                {currentTab.id === "careers" ? (
                  <GlowButton
                    type="button"
                    trigger="hover"
                    colors={["#4B4AEF", "#8A89FF"]}
                    onClick={() => onOpenResume("General Candidate Registration")}
                    className="group w-full sm:w-auto !bg-[#1C1D24] !px-8 !py-4 text-[0.90625rem] !font-semibold shadow-[0_14px_28px_-12px_rgba(22,24,34,0.45)] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <ThumbsUp className="w-4 h-4 transition-transform duration-200 group-hover:-rotate-6" />
                    {currentTab.primaryLabel}
                  </GlowButton>
                ) : (
                  <Link
                    href="/hire-talent"
                    className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1C1D24] hover:bg-[#111218] text-white px-8 py-4 text-[0.90625rem] font-semibold shadow-[0_14px_28px_-12px_rgba(22,24,34,0.45)] transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <Users className="w-4 h-4 transition-transform duration-200 group-hover:scale-105" />
                    {currentTab.primaryLabel}
                  </Link>
                )}

                <Link
                  href={currentTab.secondaryHref}
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-white/80 hover:bg-[#1A1A1A] px-8 py-4 text-[0.90625rem] font-semibold text-brand-ink border border-brand-ink/75 hover:border-[#1A1A1A] hover:text-white hover:shadow-md transition-colors duration-200 ease-out"
                >
                  {currentTab.id === "careers" ? (
                    <Briefcase className="w-4 h-4 transition-[transform,color] duration-200 ease-out group-hover:scale-105 group-hover:text-white" />
                  ) : (
                    <ArrowRight className="w-4 h-4 transition-[transform,color] duration-200 ease-out group-hover:translate-x-0.5 group-hover:text-white" />
                  )}
                  {currentTab.secondaryLabel}
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
