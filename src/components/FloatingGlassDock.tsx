"use client";

import React, { useRef, useState } from "react";

export interface DockItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive?: boolean;
  onClick: () => void;
}

interface FloatingGlassDockProps {
  items: DockItem[];
}

export function FloatingGlassDock({ items }: FloatingGlassDockProps) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [scales, setScales] = useState<number[]>(() => items.map(() => 1));
  const [isPointerActive, setIsPointerActive] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const pointerX = e.clientX;
    const maxDistance = 120;

    const nextScales = items.map((_, index) => {
      const el = itemRefs.current[index];
      if (!el) return 1;
      const rect = el.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const distance = Math.abs(pointerX - center);
      if (distance >= maxDistance) return 1;
      // Cosine falloff so hovered icon magnifies most and neighbors follow smoothly
      const ratio = Math.cos((distance / maxDistance) * (Math.PI / 2));
      return 1 + ratio * 0.45;
    });

    setIsPointerActive(true);
    setScales(nextScales);
  };

  const handleMouseLeave = () => {
    setIsPointerActive(false);
    setHoveredId(null);
    setScales(items.map(() => 1));
  };

  return (
    <div className="fixed bottom-2.5 left-1/2 z-40 -translate-x-1/2 no-print">
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="flex items-end gap-2 rounded-[22px] border border-white/65 bg-white/55 px-3 py-2 backdrop-blur-[28px] saturate-[140%] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_20px_50px_-10px_rgba(80,48,34,0.24)]"
      >
        {items.map((item, idx) => {
          const Icon = item.icon;
          const scale = scales[idx] ?? 1;
          const liftY = (scale - 1) * -18;

          return (
            <div key={item.id} className="relative flex flex-col items-center">
              {/* Name tooltip above hovered icon */}
              {hoveredId === item.id && (
                <span className="pointer-events-none absolute -top-10 whitespace-nowrap rounded-full border border-white/75 bg-[#1B1B19]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md">
                  {item.label}
                </span>
              )}

              <button
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                aria-label={item.label}
                onMouseEnter={() => setHoveredId(item.id)}
                onClick={item.onClick}
                style={{
                  transform: `translateY(${liftY.toFixed(1)}px) scale(${scale.toFixed(3)})`,
                  transformOrigin: "bottom center",
                  transition: isPointerActive
                    ? "transform 80ms linear"
                    : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl border transition-colors ${
                  item.isActive
                    ? "border-white/90 bg-white/85 text-[#B66D44] shadow-[inset_0_1px_0_rgba(255,255,255,1),0_6px_16px_rgba(182,109,68,0.2)]"
                    : "border-white/50 bg-white/45 text-[#1B1B19]/80 hover:bg-white/75 hover:text-[#1B1B19]"
                }`}
              >
                <Icon className="h-5 w-5" />
              </button>

              {/* Small indicator dot below active icon */}
              <span
                className={`mt-1 h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                  item.isActive ? "scale-100 bg-[#B66D44]" : "scale-0 bg-transparent"
                }`}
                aria-hidden="true"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
