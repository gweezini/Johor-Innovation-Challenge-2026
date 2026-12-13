"use client";

import React, { useState } from "react";
import { TNB_EMISSION_FACTOR, formatCarbon, formatRM } from "@/lib/carbon";

interface PowerTrendChartProps {
  augustKwh: number;
  augustRm?: number;
  expanded?: boolean;
}

const MAX_CAPACITY_KWH = 32_000;
const BASE_RATE_RM_PER_KWH = 18_000 / 28_500;

export function PowerTrendChart({
  augustKwh,
  augustRm,
  expanded = false,
}: PowerTrendChartProps) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>("Aug");

  const resolvedAugKwh = augustKwh || 28_500;
  const resolvedAugRm = augustRm ?? Math.round(resolvedAugKwh * BASE_RATE_RM_PER_KWH);

  const monthlySeries = [
    { month: "Jan", kwh: 20_400 },
    { month: "Feb", kwh: 21_100 },
    { month: "Mar", kwh: 21_500 },
    { month: "Apr", kwh: 20_900 },
    { month: "May", kwh: 21_800 },
    { month: "Jun", kwh: 21_300 },
    { month: "Jul", kwh: 21_269 },
    { month: "Aug", kwh: resolvedAugKwh, isSpike: true },
  ].map((item) => {
    const rm =
      item.month === "Aug"
        ? resolvedAugRm
        : Math.round(item.kwh * BASE_RATE_RM_PER_KWH);
    const tco2e = Number(((item.kwh * TNB_EMISSION_FACTOR) / 1000).toFixed(2));
    return { ...item, rm, tco2e };
  });

  const activeMonthName = hoveredMonth ?? selectedMonth;
  const activePoint =
    monthlySeries.find((m) => m.month === activeMonthName) ??
    monthlySeries[monthlySeries.length - 1];

  const barHeightClass = expanded ? "h-40" : "h-16";

  return (
    <div className="w-full space-y-2.5">
      {/* Sleek Glassmorphism Info Card / Tooltip for Active Month */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/50 bg-white/75 px-3 py-1.5 backdrop-blur-md shadow-lg">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-[#1B1B19] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
            {activePoint.month} 2026
          </span>
          {activePoint.isSpike && (
            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-800">
              +34% Spike
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] font-semibold tabular-nums text-[#1B1B19]">
          <span>{activePoint.kwh.toLocaleString("en-MY")} kWh</span>
          <span className="text-[#B66D44]">{formatRM(activePoint.rm)}</span>
          <span className="text-[#1B1B19]/70">{formatCarbon(activePoint.tco2e)}</span>
        </div>
      </div>

      {/* Interactive Vertical Gradient Bars */}
      <div
        className="flex items-end justify-between gap-2 px-1"
        onMouseLeave={() => setHoveredMonth(null)}
      >
        {monthlySeries.map((point) => {
          const pct = Math.min(
            100,
            Math.max(12, Math.round((point.kwh / MAX_CAPACITY_KWH) * 100))
          );
          const isActive = point.month === activeMonthName;

          return (
            <button
              key={point.month}
              type="button"
              onMouseEnter={() => setHoveredMonth(point.month)}
              onClick={() => setSelectedMonth(point.month)}
              aria-label={`${point.month} 2026: ${point.kwh.toLocaleString("en-MY")} kWh, ${formatRM(point.rm)}, ${formatCarbon(point.tco2e)}`}
              className="group flex flex-1 cursor-pointer flex-col items-center gap-1.5 focus:outline-none"
            >
              {expanded && (
                <span
                  className={`font-mono text-[10px] font-semibold tabular-nums transition-colors ${
                    isActive ? "text-[#1B1B19]" : "text-[#1B1B19]/60"
                  }`}
                >
                  {(point.kwh / 1000).toFixed(1)}k
                </span>
              )}

              {/* Thin rounded-pill track wrapped in high-contrast frosted glass frame when hovered/selected */}
              <div
                className={`relative flex w-4 sm:w-[18px] items-end overflow-hidden rounded-full transition-all duration-300 ease-out ${barHeightClass} ${
                  isActive
                    ? point.isSpike
                      ? "scale-110 border-2 border-amber-600 bg-amber-500/15 backdrop-blur-md shadow-md"
                      : "scale-110 border-2 border-slate-800 bg-slate-900/10 backdrop-blur-md shadow-md"
                    : point.isSpike
                    ? "border border-transparent bg-[#1B1B19]/[0.07] group-hover:scale-110 group-hover:border-2 group-hover:border-amber-600 group-hover:bg-amber-500/15 group-hover:backdrop-blur-md group-hover:shadow-md"
                    : "border border-transparent bg-[#1B1B19]/[0.07] group-hover:scale-110 group-hover:border-2 group-hover:border-slate-800 group-hover:bg-slate-900/10 group-hover:backdrop-blur-md group-hover:shadow-md"
                }`}
              >
                <div
                  style={{
                    height: `${pct}%`,
                    background: "linear-gradient(180deg, #E7A471 0%, #C5A0AB 100%)",
                  }}
                  className="w-full rounded-full transition-all duration-300"
                />
              </div>

              <span
                className={`text-[10px] font-bold tracking-tight transition-colors ${
                  isActive
                    ? "text-[#1B1B19]"
                    : point.isSpike
                    ? "text-[#B66D44]"
                    : "text-[#1B1B19]/55"
                }`}
              >
                {point.month}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
