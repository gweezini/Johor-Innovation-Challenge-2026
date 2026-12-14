"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

export interface NavTabItem<T extends string> {
  id: T;
  label: string;
}

interface GlassNavBarProps<T extends string> {
  items: NavTabItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
}

export function GlassNavBar<T extends string>({
  items,
  activeId,
  onSelect,
}: GlassNavBarProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const prevLeftRef = useRef<number | null>(null);

  const [capsule, setCapsule] = useState<{
    left: number;
    width: number;
    stretch: number;
    origin: "left center" | "right center";
  }>({
    left: 4,
    width: 96,
    stretch: 1,
    origin: "left center",
  });

  const measureActive = () => {
    const btn = itemRefs.current[activeId];
    if (!btn) return;
    const nextLeft = btn.offsetLeft;
    const nextWidth = btn.offsetWidth;
    const prevLeft = prevLeftRef.current;

    if (prevLeft !== null && prevLeft !== nextLeft) {
      const movingRight = nextLeft > prevLeft;
      // Stretch horizontally in travel direction during motion, then elastically settle back
      setCapsule({
        left: nextLeft,
        width: nextWidth,
        stretch: 1.24,
        origin: movingRight ? "left center" : "right center",
      });

      const timer = window.setTimeout(() => {
        setCapsule((curr) => ({
          ...curr,
          stretch: 1,
        }));
      }, 160);

      prevLeftRef.current = nextLeft;
      return () => window.clearTimeout(timer);
    } else {
      prevLeftRef.current = nextLeft;
      setCapsule((curr) => ({
        ...curr,
        left: nextLeft,
        width: nextWidth,
        stretch: 1,
      }));
    }
  };

  useLayoutEffect(() => {
    const cleanup = measureActive();
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  useEffect(() => {
    const handleResize = () => {
      const btn = itemRefs.current[activeId];
      if (!btn) return;
      prevLeftRef.current = btn.offsetLeft;
      setCapsule({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        stretch: 1,
        origin: "left center",
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [activeId]);

  return (
    <nav
      ref={containerRef}
      aria-label="Workspace Section Switcher"
      className="relative inline-flex shrink-0 items-center rounded-full border border-white/60 bg-white/35 p-1 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_8px_24px_rgba(92,54,38,0.1)]"
    >
      {/* Elastic Sliding Translucent Glass Capsule */}
      <span
        aria-hidden="true"
        style={{
          left: `${capsule.left}px`,
          width: `${capsule.width}px`,
          transformOrigin: capsule.origin,
          transform: `scaleX(${capsule.stretch}) scaleY(${
            capsule.stretch > 1 ? 0.92 : 1
          })`,
          transition:
            "left 420ms cubic-bezier(0.34, 1.56, 0.64, 1), width 420ms cubic-bezier(0.34, 1.56, 0.64, 1), transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
        className="pointer-events-none absolute top-1 bottom-1 rounded-full border border-white/90 bg-white/65 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_4px_14px_rgba(182,109,68,0.16)]"
      />

      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(el) => {
              itemRefs.current[item.id] = el;
            }}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`relative z-10 cursor-pointer whitespace-nowrap rounded-full px-3 sm:px-4 py-1.5 text-xs font-semibold transition-colors ${
              isActive ? "text-[#B66D44]" : "text-[#1B1B19]/70 hover:text-[#1B1B19]"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
