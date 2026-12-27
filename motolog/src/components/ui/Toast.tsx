"use client";

import { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface ToastMessage {
  id: string;
  text: string;
  type?: "success" | "error";
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
  duration?: number;
}

export function Toast({ toast, onDismiss, duration = 3000 }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [toast, duration, onDismiss]);

  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 md:bottom-6"
    >
      <div
        className={`motolog-morph-in flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium shadow-xl backdrop-blur-md ${
          isError
            ? "border-red-400/30 bg-[#1a1112]/95 text-red-200"
            : "border-[#f2bd16]/30 bg-[#fffef7]/95 text-[#181914]"
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-[#b42318]" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#087e68]" />
        )}
        <span className="flex-1">{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-[#62645c] transition hover:bg-[#f1eed8] hover:text-[#181914]"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}