import React from "react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * BriefReady brand mark: a clean vermilion badge holding an abstract
 * stacked-brief glyph resolving into a crisp verified checkmark stroke.
 */
export function BrandMark({ className, inverted = false }: BrandMarkProps) {
  const bg = inverted ? "#E8603C" : "var(--br-accent)";
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7" fill={bg} />
      {/* Subtle stacked sheet lines representing raw -> structured brief */}
      <rect
        x="8"
        y="9"
        width="16"
        height="2.4"
        rx="1.2"
        fill="#FFFFFF"
        fillOpacity="0.95"
      />
      <rect
        x="8"
        y="14.2"
        width="10"
        height="2.4"
        rx="1.2"
        fill="#FFFFFF"
        fillOpacity="0.72"
      />
      <rect
        x="8"
        y="19.4"
        width="6.5"
        height="2.4"
        rx="1.2"
        fill="#FFFFFF"
        fillOpacity="0.5"
      />
      {/* Sharp verified evidence tick */}
      <path
        d="M17.2 20.6L20 23.4L24.8 16.8"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
