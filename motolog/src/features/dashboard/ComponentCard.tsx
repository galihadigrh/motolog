"use client";

import Link from "next/link";
import { CheckCircle2, History } from "lucide-react";
import {
  ComponentItem,
  ReminderCalculation,
  ReminderStatus,
} from "@/types/database";

interface ComponentCardProps {
  component: ComponentItem;
  reminder: ReminderCalculation;
  onQuickService: (component: ComponentItem) => void;
}

const STATUS_STYLES: Record<
  ReminderStatus,
  { badge: string; bar: string; label: string }
> = {
  safe: {
    badge: "border-[#64dff0]/30 bg-[#64dff0]/10 text-[#8ceaf4]",
    bar: "bg-[#64dff0]",
    label: "Aman",
  },
  warning: {
    badge: "border-[#fbbf24]/30 bg-[#fbbf24]/12 text-[#fde68a]",
    bar: "bg-[#fbbf24]",
    label: "Waspada",
  },
  overdue: {
    badge: "border-[#f87171]/35 bg-[#f87171]/12 text-[#fca5a5]",
    bar: "bg-[#f87171]",
    label: "Terlambat",
  },
  log_only: {
    badge: "border-white/15 bg-white/5 text-[#a7c4b8]",
    bar: "bg-[#8ceaf4]/40",
    label: "Tanpa pengingat",
  },
};

export function ComponentCard({
  component,
  reminder,
  onQuickService,
}: ComponentCardProps) {
  const style = STATUS_STYLES[reminder.status];

  return (
    <article className="motolog-card flex flex-col justify-between p-5 hover:-translate-y-0.5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-white">{component.name}</h3>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${style.badge}`}
          >
            {style.label}
          </span>
        </div>

        <p className="motolog-mono mt-4 text-base font-medium text-white/90">
          {reminder.labelText}
        </p>
        {reminder.status !== "log_only" && (
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className={`motolog-bar-fill h-full rounded-full transition-all duration-300 ${style.bar}`}
            style={{ width: `${reminder.progressPercent}%` }}
          />
        </div>
        )}

        {component.note && (
          <p className="mt-1.5 line-clamp-2 break-words text-xs text-[#b1c4d6]">
            {component.note}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3.5">
        <Link
          href={`/history/${component.id}`}
          className="min-h-11 inline-flex items-center gap-1.5 text-xs font-medium text-[#b1c4d6] transition hover:text-white"
        >
          <History className="h-3.5 w-3.5" />
          <span>Riwayat</span>
        </Link>

        <button
          type="button"
          onClick={() => onQuickService(component)}
          className="min-h-11 inline-flex items-center gap-1.5 rounded-xl bg-[#64dff0]/12 px-3 py-1.5 text-xs font-semibold text-[#64dff0] transition hover:bg-[#64dff0] hover:text-[#081626]"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Catat servis</span>
        </button>
      </div>
    </article>
  );
}
