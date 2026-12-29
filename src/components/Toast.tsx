"use client";

import React from "react";
import { Check, Info, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastItem {
  id: string;
  message: string;
  tone?: "success" | "info" | "error";
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2 max-w-[360px] w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((t) => {
        const tone = t.tone ?? "success";
        return (
          <div
            key={t.id}
            role="status"
            className={cn(
              "pointer-events-auto flex items-start gap-3 px-4 py-3 border shadow-lg animate-br-fade-up text-sm",
              tone === "success" &&
                "bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] border-[var(--br-dark-border)]",
              tone === "info" &&
                "bg-[var(--br-surface)] text-[var(--br-ink)] border-[var(--br-border-strong)]",
              tone === "error" &&
                "bg-[var(--br-accent)] text-white border-[var(--br-accent)]"
            )}
          >
            <span className="mt-0.5 shrink-0">
              {tone === "success" && <Check className="w-4 h-4 text-[var(--br-accent)]" />}
              {tone === "info" && <Info className="w-4 h-4 text-[var(--br-accent)]" />}
              {tone === "error" && <AlertTriangle className="w-4 h-4 text-white" />}
            </span>
            <p className="flex-1 leading-snug font-medium">{t.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100 transition-opacity shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
