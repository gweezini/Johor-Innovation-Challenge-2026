"use client";

import React, { useRef, useState } from "react";

interface LiquidGlassCardProps {
  children: React.ReactNode;
  variant?: "glass" | "solid" | "dark";
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  disableTilt?: boolean;
}

const MAX_TILT_DEG = 4;

export function LiquidGlassCard({
  children,
  variant = "glass",
  className = "",
  onClick,
  disableTilt = false,
}: LiquidGlassCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    el.style.setProperty("--spot-opacity", "1");

    if (!disableTilt) {
      const px = (x / rect.width) * 2 - 1; // [-1, 1]
      const py = (y / rect.height) * 2 - 1; // [-1, 1]
      const rotateY = Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, px * MAX_TILT_DEG));
      const rotateX = Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, -py * MAX_TILT_DEG));

      el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(
        2
      )}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    }
    if (!isHovered) setIsHovered(true);
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--spot-opacity", "0");
    el.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
    setIsHovered(false);
  };

  const baseClass =
    variant === "dark"
      ? "dark-anchor-card"
      : variant === "solid"
      ? "solid-ranking-card"
      : "glass-card";

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transition: isHovered
          ? "transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)"
          : "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`${baseClass} overflow-hidden ${className}`}
    >
      {/* Inner cursor-following radial spotlight */}
      <div className="glass-card-spotlight" aria-hidden="true" />
      {/* Localized bright border rim highlight */}
      <div className="glass-card-rim" aria-hidden="true" />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
