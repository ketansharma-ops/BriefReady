"use client";

import React from "react";
import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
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
      className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2.5 max-w-[380px] w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((t) => {
        const tone = t.tone ?? "success";
        return (
          <div
            key={t.id}
            role="status"
            className={cn(
              "pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-xl border backdrop-blur-xl shadow-2xl animate-br-fade-up text-sm",
              tone === "success" &&
                "bg-[#151515]/95 text-[#F3F1EC] border-[#F45127]/40",
              tone === "info" &&
                "bg-[var(--br-surface-elevated)]/95 text-[var(--br-ink)] border-[var(--br-border-strong)]",
              tone === "error" &&
                "bg-[#F45127] text-white border-white/20"
            )}
          >
            <span className="mt-0.5 shrink-0">
              {tone === "success" && <CheckCircle2 className="w-4 h-4 text-[#F45127]" />}
              {tone === "info" && <Info className="w-4 h-4 text-[#F45127]" />}
              {tone === "error" && <AlertTriangle className="w-4 h-4 text-white" />}
            </span>
            <p className="flex-1 leading-snug font-medium">{t.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss notification"
              className="opacity-65 hover:opacity-100 transition-opacity shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
