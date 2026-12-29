"use client";

import React, { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_KEY = "briefready_theme_v2";

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getSnapshot(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot(): "light" | "dark" {
  return "light";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = () => {
    const next = theme === "light" ? "dark" : "light";
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage failures
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--br-border-strong)] bg-[var(--br-surface)] hover:bg-[var(--br-card)] text-[var(--br-ink)] text-xs font-semibold transition-colors cursor-pointer br-focus shrink-0"
    >
      {theme === "light" ? (
        <>
          <Moon className="w-3.5 h-3.5 text-[var(--br-accent)]" />
          <span className="hidden sm:inline">Dark</span>
        </>
      ) : (
        <>
          <Sun className="w-3.5 h-3.5 text-[var(--br-peach-ink)]" />
          <span className="hidden sm:inline">Light</span>
        </>
      )}
    </button>
  );
}
