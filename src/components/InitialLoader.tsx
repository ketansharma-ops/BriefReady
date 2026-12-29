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
      className={`fixed inset-0 z-[100] bg-[#141413] text-[#F1EFEA] flex flex-col items-center justify-center transition-opacity duration-300 ${
        ready ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-5 px-6">
        <div className="flex items-center gap-3">
          <BrandMark inverted className="w-9 h-9" />
          <span className="font-display text-2xl font-extrabold tracking-[-0.02em] leading-none">
            BriefReady
          </span>
        </div>
        <div className="w-48 h-[2px] bg-[#2C2A27] overflow-hidden relative">
          <div className="h-full w-1/3 bg-[#E3522B] animate-br-loader-bar" />
        </div>
        <p className="text-xs font-medium text-[#928C83]">
          Evidence-first requirement intelligence
        </p>
      </div>
    </div>
  );
}
