import React from "react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 30 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="30" height="30" rx="8" fill="#151515" />
      <rect
        x="0.75"
        y="0.75"
        width="28.5"
        height="28.5"
        rx="7.25"
        stroke="#F45127"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <rect x="7" y="8" width="10" height="2.4" rx="1.2" fill="#F3F1EC" />
      <rect
        x="7"
        y="13.5"
        width="16"
        height="2.2"
        rx="1.1"
        fill="#F3F1EC"
        fillOpacity="0.45"
      />
      <rect x="7" y="19" width="11" height="3.2" rx="1.6" fill="#F45127" />
      <circle cx="21.5" cy="20.6" r="1.8" fill="#F8D9CC" />
    </svg>
  );
}
