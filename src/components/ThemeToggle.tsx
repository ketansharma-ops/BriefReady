"use client";

import React, { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_KEY = "briefready_theme_v1";

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getSnapshot(): "dark" | "light" {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

function getServerSnapshot(): "dark" | "light" {
  return "dark";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.remove("dark", "light");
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
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--br-border-strong)] bg-[var(--br-surface-elevated)] hover:bg-[var(--br-surface-hover)] text-[var(--br-ink)] transition-colors cursor-pointer br-focus"
    >
      {theme === "dark" ? (
        <Sun className="w-4 h-4 text-[#F8D9CC]" />
      ) : (
        <Moon className="w-4 h-4 text-[#171717]" />
      )}
    </button>
  );
}
