"use client";

import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import type { ToastMessage } from "@/types/letter";

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const styles =
    toast.type === "success"
      ? {
          wrap: "border-emerald-200/90 bg-white/96 text-emerald-950",
          iconBg: "bg-emerald-100 text-emerald-700",
          Icon: CheckCircle2,
        }
      : toast.type === "error"
      ? {
          wrap: "border-rose-200/90 bg-white/96 text-rose-950",
          iconBg: "bg-rose-100 text-rose-700",
          Icon: XCircle,
        }
      : {
          wrap: "border-indigo-200/90 bg-white/96 text-slate-900",
          iconBg: "bg-indigo-100 text-indigo-700",
          Icon: Info,
        };

  const Icon = styles.Icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-enter fixed top-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2"
    >
      <div
        className={`flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-[0_14px_38px_-10px_rgba(15,23,42,0.2)] backdrop-blur-xl ${styles.wrap}`}
      >
        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${styles.iconBg}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
        <p className="flex-1 text-sm font-semibold leading-snug">
          {toast.message}
        </p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
