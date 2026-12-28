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

function getServiceActionLabel(componentName: string): string {
  const name = componentName.trim().toLocaleLowerCase("id-ID");

  if (name.includes("filter oli")) return "Catat ganti filter oli";
  if (name.includes("filter udara")) return "Catat ganti filter udara";
  if (name.includes("oli gardan")) return "Catat ganti oli gardan";
  if (name.includes("oli")) return "Catat ganti oli";
  if (name.includes("kampas rem")) return "Catat ganti kampas rem";
  if (name.includes("v-belt") || name.includes("van belt")) return "Catat ganti V-belt";
  if (name.includes("rantai")) return "Catat servis rantai";
  if (name.includes("busi")) return "Catat ganti busi";
  if (name.includes("aki")) return "Catat ganti aki";
  if (name.includes("ban")) return "Catat ganti ban";
  if (name.includes("shock") || name.includes("suspensi")) return "Catat servis suspensi";
  if (name.includes("rem")) return "Catat servis rem";

  return "Catat servis";
}

const STATUS_STYLES: Record<
  ReminderStatus,
  { badge: string; bar: string; label: string }
> = {
  safe: {
    badge: "border-[#f2bd16]/30 bg-[#f2bd16]/10 text-[#087e68]",
    bar: "bg-[#f2bd16]",
    label: "Aman",
  },
  warning: {
    badge: "border-[#fbbf24]/30 bg-[#fbbf24]/12 text-[#8b5d00]",
    bar: "bg-[#fbbf24]",
    label: "Waspada",
  },
  overdue: {
    badge: "border-[#f87171]/35 bg-[#f87171]/12 text-[#b42318]",
    bar: "bg-[#f87171]",
    label: "Terlambat",
  },
  log_only: {
    badge: "border-white/15 bg-[#f1eed8] text-[#62645c]",
    bar: "bg-[#087e68]/40",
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
    <article className="motolog-card flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-[#181914]">{component.name}</h3>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.badge}`}
          >
            {style.label}
          </span>
        </div>

        <p className="motolog-mono mt-5 text-lg font-semibold tracking-tight text-[#181914]/90">
          {reminder.labelText}
        </p>
        {reminder.status !== "log_only" && (
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#087e68]/10">
            <div
              className={`motolog-bar-fill h-full rounded-full transition-[width] duration-300 ${style.bar} ${
                reminder.progressPercent === 100 ? "md:animate-none! md:transition-none md:rounded-none" : ""
              }`}
              style={{ width: `${reminder.progressPercent}%` }}
            />
          </div>
        )}

        {component.note && (
          <p className="mt-1.5 line-clamp-2 break-words text-xs text-[#62645c]">
            {component.note}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#20211d]/15 pt-3.5">
        <Link
          href={`/history/${component.id}`}
          className="min-h-11 inline-flex items-center gap-1.5 rounded-xl pr-2 text-xs font-medium text-[#62645c] transition hover:text-[#181914]"
        >
          <History className="h-3.5 w-3.5" />
          <span>Riwayat</span>
        </Link>

        <button
          type="button"
          onClick={() => onQuickService(component)}
          className="min-h-11 inline-flex max-w-[72%] items-center justify-center gap-1.5 rounded-xl bg-[#f2bd16]/12 px-3 py-1.5 text-center text-[11px] font-semibold leading-tight text-[#087e68] transition hover:bg-[#f2bd16] hover:text-[#181914] sm:text-xs"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span className="line-clamp-2">{getServiceActionLabel(component.name)}</span>
        </button>
      </div>
    </article>
  );
}
