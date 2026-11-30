"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  useAdminTheme,
  type AdminTheme,
} from "@/components/admin/AdminThemeContext";

export interface IntakeBucketPoint {
  label: string;
  rangeLabel: string;
  count: number;
}

export interface DonutSlice {
  name: string;
  value: number;
  lightColor: string;
  darkColor: string;
}

export type AvailabilitySlice = DonutSlice;

export interface SupplyDemandPoint {
  label: string;
  fullLabel: string;
  candidates: number;
  demand: number;
}

interface CustomTooltipPayload {
  name?: string;
  dataKey?: string;
  value?: number;
  color?: string;
  payload?: {
    rangeLabel?: string;
    fullLabel?: string;
    label?: string;
  };
}

function IntakeTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: CustomTooltipPayload[];
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0];
  const label = point.payload?.rangeLabel ?? point.payload?.label ?? "";
  const count = Number(point.value ?? 0);

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#18181B] px-3 py-2 shadow-sm">
      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="text-[13px] font-semibold text-zinc-950 dark:text-white mt-0.5 tabular-nums">
        {count} {count === 1 ? "candidate" : "candidates"}
      </p>
    </div>
  );
}

function MixTooltip({
  active,
  payload,
  total,
}: {
  active?: boolean;
  payload?: CustomTooltipPayload[];
  total: number;
}) {
  if (!active || !payload?.length) return null;
  const slice = payload[0];
  const count = Number(slice.value ?? 0);
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 shadow-lg">
      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
        {slice.name}
      </p>
      <p className="text-[13px] font-semibold text-zinc-950 dark:text-white mt-0.5 tabular-nums">
        {count} ({pct}%)
      </p>
    </div>
  );
}

function SupplyDemandTooltip({
  active,
  payload,
  demandLabel,
}: {
  active?: boolean;
  payload?: CustomTooltipPayload[];
  demandLabel: string;
}) {
  if (!active || !payload?.length) return null;
  const title =
    payload[0].payload?.fullLabel ?? payload[0].payload?.label ?? "";
  const candPoint = payload.find((p) => p.dataKey === "candidates");
  const demandPoint = payload.find((p) => p.dataKey === "demand");

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#18181B] px-3 py-2 shadow-sm min-w-[165px]">
      <p className="text-[11.5px] font-semibold text-zinc-950 dark:text-white mb-1.5">
        {title}
      </p>
      <div className="space-y-1 text-[12px]">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-[#6366F1]" />
            <span>Candidates</span>
          </span>
          <span className="font-semibold text-zinc-950 dark:text-white tabular-nums">
            {Number(candPoint?.value ?? 0)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
            <span>{demandLabel}</span>
          </span>
          <span className="font-semibold text-zinc-950 dark:text-white tabular-nums">
            {Number(demandPoint?.value ?? 0)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function CandidateIntakeChart({
  data,
}: {
  data: IntakeBucketPoint[];
}) {
  const { theme } = useAdminTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark: boolean = (theme as AdminTheme) === "dark";
  const defaultBarFill = isDark ? "#3F3F46" : "#D4D4D8";
  const gridStroke = isDark ? "#27272A" : "#E4E4E7";
  const axisTickColor = isDark ? "#A1A1AA" : "#71717A";

  if (!mounted) {
    return (
      <div className="h-[250px] w-full rounded-xl bg-zinc-50 dark:bg-zinc-900/50 animate-pulse" />
    );
  }

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 6, left: -24, bottom: 0 }}
        >
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            stroke={gridStroke}
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisTickColor, fontSize: 11 }}
            dy={6}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisTickColor, fontSize: 11 }}
          />
          <Tooltip cursor={false} content={<IntakeTooltip />} />
          <Bar
            dataKey="count"
            maxBarSize={22}
            fill={defaultBarFill}
            radius={[6, 6, 0, 0]}
            activeBar={{ fill: "#6366F1" }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AnalyticsDonutChart({
  slices,
  centerValue,
  centerLabel,
  emptyMessage,
}: {
  slices: DonutSlice[];
  centerValue: number;
  centerLabel: string;
  emptyMessage?: string;
}) {
  const { theme } = useAdminTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark: boolean = (theme as AdminTheme) === "dark";
  const ringTotal = slices.reduce((sum, s) => sum + s.value, 0);
  const hasData = ringTotal > 0;
  const chartData = hasData
    ? slices.filter((s) => s.value > 0)
    : [{ name: "Empty", value: 1, lightColor: "#E4E4E7", darkColor: "#27272A" }];

  return (
    <div className="flex-1 flex flex-col items-center w-full">
      <div className="flex-1 flex items-center justify-center my-4 w-full">
        <div className="relative w-full h-[196px]">
          {!mounted ? (
            <div className="w-[164px] h-[164px] mx-auto mt-4 rounded-full border-[18px] border-zinc-100 dark:border-zinc-800 animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={hasData ? 3 : 0}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {chartData.map((slice) => (
                    <Cell
                      key={slice.name}
                      fill={isDark ? slice.darkColor : slice.lightColor}
                    />
                  ))}
                </Pie>
                {hasData && (
                  <Tooltip
                    wrapperStyle={{ zIndex: 50, pointerEvents: "none" }}
                    content={<MixTooltip total={ringTotal} />}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>
          )}

          {/* Centered Ring Total */}
          <div className="z-0 pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-heading text-[24px] font-bold text-zinc-950 dark:text-white leading-none tabular-nums">
              {centerValue}
            </span>
            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mt-1">
              {centerLabel}
            </span>
          </div>
        </div>
      </div>

      {/* 2-Column Dot Legend */}
      {!hasData && emptyMessage ? (
        <p className="mt-2 w-full text-center pt-3 border-t border-zinc-100 dark:border-zinc-800 text-[12px] text-zinc-500 dark:text-zinc-400">
          {emptyMessage}
        </p>
      ) : (
        <div className="mt-2 w-full grid grid-cols-2 gap-x-3 gap-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
          {slices.map((slice) => {
            const pct =
              ringTotal > 0 ? Math.round((slice.value / ringTotal) * 100) : 0;
            return (
              <div
                key={slice.name}
                className="flex items-center justify-between gap-1.5 text-[11px] min-w-0"
              >
                <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{
                      backgroundColor: isDark
                        ? slice.darkColor
                        : slice.lightColor,
                    }}
                  />
                  <span className="truncate">{slice.name}</span>
                </span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-200 tabular-nums shrink-0">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AvailabilityDonutChart({
  slices,
  total,
}: {
  slices: AvailabilitySlice[];
  total: number;
}) {
  return (
    <AnalyticsDonutChart
      slices={slices}
      centerValue={total}
      centerLabel="Candidates"
    />
  );
}

export function TopSkillsDonutChart({
  slices,
  uniqueSkillCount,
}: {
  slices: DonutSlice[];
  uniqueSkillCount: number;
}) {
  return (
    <AnalyticsDonutChart
      slices={slices}
      centerValue={uniqueSkillCount}
      centerLabel={uniqueSkillCount === 1 ? "Unique Skill" : "Unique Skills"}
      emptyMessage="No skills recorded in this timeframe."
    />
  );
}

export function SupplyDemandChart({
  data,
  demandLabel,
}: {
  data: SupplyDemandPoint[];
  demandLabel: string;
}) {
  const { theme } = useAdminTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark: boolean = (theme as AdminTheme) === "dark";
  const gridStroke = isDark ? "#27272A" : "#E4E4E7";
  const axisTickColor = isDark ? "#A1A1AA" : "#71717A";

  if (!mounted) {
    return (
      <div className="h-[260px] w-full rounded-xl bg-zinc-50 dark:bg-zinc-900/50 animate-pulse" />
    );
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
          barGap={4}
        >
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            stroke={gridStroke}
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisTickColor, fontSize: 11 }}
            dy={6}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisTickColor, fontSize: 11 }}
          />
          <Tooltip
            cursor={false}
            content={<SupplyDemandTooltip demandLabel={demandLabel} />}
          />
          <Bar
            dataKey="candidates"
            name="Candidates"
            fill="#6366F1"
            maxBarSize={20}
            radius={[6, 6, 0, 0]}
            activeBar={{ fill: "#4F46E5" }}
          />
          <Bar
            dataKey="demand"
            name={demandLabel}
            fill="#38BDF8"
            maxBarSize={20}
            radius={[6, 6, 0, 0]}
            activeBar={{ fill: "#0EA5E9" }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
