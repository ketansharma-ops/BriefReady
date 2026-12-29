"use client";

import React, { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

interface NavbarProps {
  onStartAnalysing: () => void;
  engineLabel: string;
  isLive: boolean;
}

const NAV_LINKS = [
  { href: "#workspace", label: "Workspace" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#features", label: "Features" },
  { href: "#about", label: "About" },
];

export function Navbar({ onStartAnalysing, engineLabel, isLive }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--br-border)] backdrop-blur-xl"
      style={{ backgroundColor: "var(--br-header-bg)" }}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <a
          href="#top"
          className="flex items-center gap-2.5 group br-focus shrink-0"
        >
          <BrandMark className="w-8 h-8 transition-transform group-hover:scale-105" />
          <span className="font-display text-[25px] leading-none tracking-[0.05em] text-[var(--br-ink)]">
            BRIEFREADY
          </span>
        </a>

        {/* Centered Pill Navigation */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[var(--br-surface-elevated)] border border-[var(--br-border)]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[var(--br-ink-secondary)] hover:text-[var(--br-ink)] hover:bg-[var(--br-surface-hover)] transition-colors br-focus"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <div
            title={engineLabel}
            className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--br-border)] bg-[var(--br-surface-elevated)]"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isLive ? "bg-[#F45127] animate-br-pulse-dot" : "bg-[var(--br-muted)]"
              }`}
            />
            <span className="text-[11px] font-medium text-[var(--br-ink-secondary)]">
              {isLive ? "AI Connected" : "Demo Mode"}
            </span>
          </div>
          <ThemeToggle />
          <button
            type="button"
            onClick={onStartAnalysing}
            className="inline-flex items-center gap-2 bg-[#F45127] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm shadow-[#F45127]/25 transition-all cursor-pointer br-focus"
          >
            Start Analysing
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-[var(--br-border-strong)] bg-[var(--br-surface-elevated)] text-[var(--br-ink)] br-focus"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--br-border)] bg-[var(--br-surface)] px-4 py-4 space-y-3 animate-br-fade-up">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[var(--br-ink)] hover:text-[#F45127] py-2.5 px-2 rounded-lg hover:bg-[var(--br-surface-hover)]"
              >
                {item.label}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartAnalysing();
            }}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#F45127] text-white text-sm font-semibold px-4 py-3 rounded-xl"
          >
            Start Analysing
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </header>
  );
}
