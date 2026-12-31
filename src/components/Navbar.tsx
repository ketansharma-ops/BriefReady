"use client";

import React, { useState } from "react";
import { ArrowRight, Menu, X, FolderOpen } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

interface NavbarProps {
  onStartAnalysing: () => void;
  onOpenProjects: () => void;
  projectCount: number;
  engineLabel: string;
  isLive: boolean;
}

const NAV_LINKS = [
  { href: "#workspace", label: "Workspace" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#features", label: "Features" },
  { href: "#about", label: "About" },
];

export function Navbar({
  onStartAnalysing,
  onOpenProjects,
  projectCount,
  engineLabel,
  isLive,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur-sm border-b border-[var(--br-border)]"
      style={{ backgroundColor: "var(--br-header-bg)" }}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="#top"
          className="flex items-center gap-2.5 group br-focus shrink-0"
        >
          <BrandMark className="w-7 h-7 transition-transform group-hover:scale-[1.03]" />
          <span className="font-display text-lg font-extrabold tracking-[-0.02em] text-[var(--br-ink)]">
            BriefReady
          </span>
        </a>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[var(--br-ink-2)] hover:text-[var(--br-accent)] transition-colors br-focus py-1"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <div
            title={engineLabel}
            className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 border border-[var(--br-border)] bg-[var(--br-card)]"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isLive ? "bg-[var(--br-accent)]" : "bg-[var(--br-muted)]"
              }`}
            />
            <span className="text-xs font-medium text-[var(--br-ink)]">
              {isLive ? "AI Ready" : "Demo Mode"}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenProjects}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--br-border)] bg-[var(--br-surface)] hover:bg-[var(--br-card)] text-xs font-semibold text-[var(--br-ink)] transition-colors cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5 text-[var(--br-accent)]" />
            <span>Projects</span>
            {projectCount > 0 && (
              <span className="px-1.5 py-0.5 bg-[var(--br-card)] text-[10px] font-bold tabular-nums">
                {projectCount}
              </span>
            )}
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={onStartAnalysing}
            className="inline-flex items-center gap-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold px-4 py-2.5 border border-[var(--br-accent)] transition-colors cursor-pointer br-focus"
          >
            Start Analysing
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={onOpenProjects}
            aria-label="Open saved projects"
            className="p-2 border border-[var(--br-border)] bg-[var(--br-surface)] text-[var(--br-ink)] cursor-pointer"
          >
            <FolderOpen className="w-4 h-4 text-[var(--br-accent)]" />
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="p-2 border border-[var(--br-border-strong)] bg-[var(--br-surface)] text-[var(--br-ink)] br-focus cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--br-border)] bg-[var(--br-bg)] px-4 py-4 space-y-3 animate-br-fade-up">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[var(--br-ink)] hover:text-[var(--br-accent)] py-2.5 border-b border-[var(--br-border)]"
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
            className="w-full inline-flex items-center justify-center gap-2 bg-[var(--br-accent)] text-white text-sm font-semibold px-4 py-3"
          >
            Start Analysing
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </header>
  );
}
