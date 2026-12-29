"use client";

import React, { useEffect, useState } from "react";
import { BrandMark } from "./BrandMark";

export function InitialLoader({
  ready,
  onDone,
}: {
  ready: boolean;
  onDone?: () => void;
}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      setHidden(true);
      onDone?.();
    }, 320);
    return () => clearTimeout(t);
  }, [ready, onDone]);

  if (hidden) return null;

  return (
    <div
      aria-hidden={ready}
      className={`fixed inset-0 z-[100] bg-[#0F0F0E] text-[#F3F1EC] flex flex-col items-center justify-center transition-opacity duration-300 ${
        ready ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-5 px-6">
        <div className="flex items-center gap-3">
          <BrandMark className="w-10 h-10" />
          <span className="font-display text-4xl tracking-[0.06em] leading-none">
            BRIEFREADY
          </span>
        </div>
        <div className="w-48 h-[2px] rounded-full bg-white/10 overflow-hidden relative">
          <div className="h-full w-1/3 rounded-full bg-[#F45127] animate-br-loader-bar" />
        </div>
        <p className="label-meta text-[#8C867E]">
          Evidence-First Requirement Intelligence
        </p>
      </div>
    </div>
  );
}
