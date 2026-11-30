"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import indiaMap from "@svg-maps/india";
import { Minus, MoreHorizontal, Plus } from "lucide-react";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import {
  INDIA_STATE_NAMES,
  summarizeIndiaStates,
  type IndiaStateStat,
} from "@/lib/admin/indiaStateMapper";
import type { Candidate } from "@/types/admin";

interface TooltipState {
  id: string;
  name: string;
  count: number;
  percentage: number;
  xPct: number;
  yPct: number;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

function StateBreakdownItem({
  stat,
  onHover,
  onLeave,
  className = "",
}: {
  stat: IndiaStateStat;
  onHover: (id: string) => void;
  onLeave: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      tabIndex={0}
      onMouseEnter={() => onHover(stat.id)}
      onMouseLeave={() => onLeave(stat.id)}
      onFocus={() => onHover(stat.id)}
      onBlur={() => onLeave(stat.id)}
      className={`group/row cursor-pointer outline-none ${className}`}
    >
      <p className="text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200 group-hover/row:text-[#5B5BF0] dark:group-hover/row:text-indigo-400 truncate transition-colors leading-snug">
        {stat.name}
      </p>
      <div className="mt-1.5 flex items-center gap-3">
        <div className="flex-1 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#5B5BF0] dark:bg-[#6366F1] transition-all duration-300"
            style={{ width: `${Math.max(stat.percentage, 8)}%` }}
          />
        </div>
        <span className="text-[12px] font-medium text-zinc-600 dark:text-zinc-300 tabular-nums shrink-0 min-w-[2.4rem] text-right">
          {stat.percentage}%
        </span>
      </div>
    </div>
  );
}

function getChoroplethFill(
  count: number,
  maxCount: number,
  isDark: boolean,
  isHovered: boolean
): string {
  if (count <= 0) {
    if (isHovered) {
      return isDark ? "rgba(79, 70, 229, 0.45)" : "#C7D2FE";
    }
    return isDark ? "#27272A" : "#E4E4E7";
  }

  const ratio = maxCount > 1 ? count / maxCount : 1;

  if (ratio >= 0.7) {
    if (isHovered) return isDark ? "#818CF8" : "#4338CA";
    return isDark ? "#6366F1" : "#4F46E5";
  }

  if (ratio >= 0.35) {
    if (isHovered) return isDark ? "#818CF8" : "#4F46E5";
    return isDark ? "#5B5BF0" : "#6366F1";
  }

  if (isHovered) return isDark ? "#818CF8" : "#818CF8";
  return isDark ? "rgba(99, 102, 241, 0.55)" : "#A5B4FC";
}

interface TopStatesMapCardProps {
  candidates: Candidate[];
}

export default function TopStatesMapCard({
  candidates,
}: TopStatesMapCardProps) {
  const { theme } = useAdminTheme();
  const isDark = theme === "dark";

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pointerCoords, setPointerCoords] = useState<{
    xPct: number;
    yPct: number;
  }>({ xPct: 50, yPct: 18 });

  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [menuOpen]);

  const summary = useMemo(
    () => summarizeIndiaStates(candidates),
    [candidates]
  );

  const maxStateCount = useMemo(() => {
    let max = 0;
    for (const count of Object.values(summary.countsById)) {
      if (count > max) max = count;
    }
    return max;
  }, [summary.countsById]);

  // Render active states (>= 1 candidate) after inactive states so crisp borders sit on top.
  const orderedLocations = useMemo(() => {
    const inactive: typeof indiaMap.locations = [];
    const active: typeof indiaMap.locations = [];
    for (const loc of indiaMap.locations) {
      if ((summary.countsById[loc.id] ?? 0) >= 1) {
        active.push(loc);
      } else {
        inactive.push(loc);
      }
    }
    active.sort(
      (a, b) =>
        (summary.countsById[a.id] ?? 0) - (summary.countsById[b.id] ?? 0)
    );
    return [...inactive, ...active];
  }, [summary.countsById]);

  const activeTooltip = useMemo<TooltipState | null>(() => {
    if (!hoveredId) return null;
    const count = summary.countsById[hoveredId] ?? 0;
    const percentage =
      summary.totalCandidates > 0
        ? Math.round((count / summary.totalCandidates) * 100)
        : 0;
    return {
      id: hoveredId,
      name: INDIA_STATE_NAMES[hoveredId] ?? hoveredId.toUpperCase(),
      count,
      percentage,
      xPct: pointerCoords.xPct,
      yPct: pointerCoords.yPct,
    };
  }, [hoveredId, pointerCoords, summary]);

  const handleZoomChange = (delta: number) => {
    setZoom((prev) => {
      const next = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, Number((prev + delta).toFixed(2)))
      );
      if (next <= MIN_ZOOM) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  };

  const handleMouseMoveContainer = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragging && dragStartRef.current && zoom > 1) {
      const dx = e.clientX - dragStartRef.current.clientX;
      const dy = e.clientY - dragStartRef.current.clientY;
      const limit = 110 * (zoom - 1);
      setPan({
        x: Math.max(-limit, Math.min(limit, dragStartRef.current.panX + dx)),
        y: Math.max(-limit, Math.min(limit, dragStartRef.current.panY + dy)),
      });
    }

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    setPointerCoords({
      xPct: Math.min(78, Math.max(22, rawX)),
      yPct: Math.min(78, Math.max(14, rawY)),
    });
  };

  const statePairs = useMemo(() => {
    const pairs: Array<[IndiaStateStat, IndiaStateStat | null]> = [];
    for (let i = 0; i < summary.topStates.length; i += 2) {
      pairs.push([summary.topStates[i], summary.topStates[i + 1] ?? null]);
    }
    return pairs;
  }, [summary.topStates]);

  const handleRowHover = (id: string) => {
    setPointerCoords({ xPct: 50, yPct: 18 });
    setHoveredId(id);
  };

  const handleRowLeave = (id: string) => {
    setHoveredId((prev) => (prev === id ? null : prev));
  };

  return (
    <section className="h-full rounded-xl border border-zinc-200 bg-white dark:border-zinc-800/80 dark:bg-[#141417] p-5 flex flex-col justify-between">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="font-heading text-[15.5px] font-semibold tracking-tight text-zinc-950 dark:text-white">
          Top States
        </h2>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Top States options"
            aria-expanded={menuOpen}
            className="w-7 h-7 rounded-md flex items-center justify-center text-zinc-400 hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1.5 w-44 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#18181B] shadow-md p-1.5 z-30 text-[12px]">
              <p className="px-2 py-1 text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                {summary.resolvedCount} of {summary.totalCandidates} mapped
              </p>
              {zoom > MIN_ZOOM && (
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors"
                >
                  Reset map zoom
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Borderless Centered India SVG Map Area */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMoveContainer}
        onMouseDown={(e) => {
          if (zoom <= 1) return;
          dragStartRef.current = {
            clientX: e.clientX,
            clientY: e.clientY,
            panX: pan.x,
            panY: pan.y,
          };
          setDragging(true);
        }}
        onMouseUp={() => {
          setDragging(false);
          dragStartRef.current = null;
        }}
        onMouseLeave={() => {
          setDragging(false);
          dragStartRef.current = null;
          setHoveredId(null);
        }}
        className={`relative w-full h-[290px] sm:h-[320px] lg:h-[340px] overflow-hidden select-none flex items-center justify-center ${
          zoom > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : ""
        }`}
      >
        <div
          className="w-full h-full flex items-center justify-center py-2 px-6 transition-transform duration-200 ease-out"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: "center center",
          }}
        >
          <svg
            viewBox={indiaMap.viewBox}
            aria-label={indiaMap.label}
            className="w-full h-full max-h-full"
          >
            {orderedLocations.map((loc) => {
              const count = summary.countsById[loc.id] ?? 0;
              const isActive = count >= 1;
              const isHovered = hoveredId === loc.id;
              const fill = getChoroplethFill(
                count,
                maxStateCount,
                isDark,
                isHovered
              );

              const stroke = isActive
                ? isDark
                  ? "#FFFFFF"
                  : "#EEF2FF"
                : isDark
                ? "#18181B"
                : "#D4D4D8";

              return (
                <path
                  key={loc.id}
                  id={`india-state-${loc.id}`}
                  d={loc.path}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isActive ? (isHovered ? 1.25 : 0.9) : 0.5}
                  strokeLinejoin="round"
                  tabIndex={0}
                  aria-label={`${loc.name}: ${count} candidates`}
                  onMouseEnter={() => setHoveredId(loc.id)}
                  onFocus={() => {
                    setPointerCoords({ xPct: 50, yPct: 16 });
                    setHoveredId(loc.id);
                  }}
                  onBlur={() =>
                    setHoveredId((prev) => (prev === loc.id ? null : prev))
                  }
                  className="transition-colors duration-150 cursor-pointer outline-none"
                />
              );
            })}
          </svg>
        </div>

        {/* Floating Tooltip */}
        {activeTooltip && (
          <div
            role="status"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg border border-zinc-200 dark:border-zinc-700/80 bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-sm px-2.5 py-1.5 shadow-sm z-20 whitespace-nowrap"
            style={{
              left: `${activeTooltip.xPct}%`,
              top: `${activeTooltip.yPct}%`,
            }}
          >
            <p className="text-[11.5px] font-semibold text-zinc-950 dark:text-white leading-tight">
              {activeTooltip.name}
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums mt-0.5">
              {activeTooltip.count === 0
                ? "0 candidates"
                : `${activeTooltip.count} ${
                    activeTooltip.count === 1 ? "candidate" : "candidates"
                  } (${activeTooltip.percentage}%)`}
            </p>
          </div>
        )}

        {/* Stacked + / - Zoom Controls Anchored Bottom-Right */}
        <div className="absolute bottom-2 right-2 flex flex-col rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#18181B] divide-y divide-zinc-200 dark:divide-zinc-800 overflow-hidden z-20">
          <button
            type="button"
            onClick={() => handleZoomChange(ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in map"
            title="Zoom in"
            className="w-7 h-7 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomChange(-ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out map"
            title="Zoom out"
            className="w-7 h-7 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom 2-Column Progress Breakdown (Top 6 States with Vertical Dividers) */}
      <div className="mt-4 space-y-4">
        {statePairs.length === 0 ? (
          <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 text-center py-2">
            No regional state data available in this timeframe.
          </p>
        ) : (
          statePairs.map(([leftStat, rightStat]) => (
            <div
              key={leftStat.id}
              className="grid grid-cols-1 sm:grid-cols-2 sm:divide-x divide-zinc-200 dark:divide-zinc-800/80 gap-y-4"
            >
              <StateBreakdownItem
                stat={leftStat}
                onHover={handleRowHover}
                onLeave={handleRowLeave}
                className="sm:pr-5"
              />
              {rightStat ? (
                <StateBreakdownItem
                  stat={rightStat}
                  onHover={handleRowHover}
                  onLeave={handleRowLeave}
                  className="sm:pl-5"
                />
              ) : (
                <div className="hidden sm:block sm:pl-5" />
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
