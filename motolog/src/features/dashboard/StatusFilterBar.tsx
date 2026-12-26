"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { ReminderStatus } from "@/types/database";

export type FilterValue = "all" | ReminderStatus;

interface StatusFilterBarProps {
  activeFilter: FilterValue;
  counts: {
    all: number;
    overdue: number;
    warning: number;
    safe: number;
    log_only: number;
  };
  onChange: (value: FilterValue) => void;
}

export function StatusFilterBar({
  activeFilter,
  counts,
  onChange,
}: StatusFilterBarProps) {
  const chips: { value: FilterValue; label: string; dotColor?: string; count: number }[] = [
    { value: "all", label: "Semua", count: counts.all },
    { value: "overdue", label: "Terlambat", dotColor: "bg-[#b42318]", count: counts.overdue },
    { value: "warning", label: "Waspada", dotColor: "bg-[#a87900]", count: counts.warning },
    { value: "safe", label: "Aman", dotColor: "bg-[#087e68]", count: counts.safe },
  ];

  if (counts.log_only > 0) {
    chips.push({
      value: "log_only",
      label: "Catatan",
      dotColor: "bg-zinc-500",
      count: counts.log_only,
    });
  }

  return (
    <div className="flex items-center gap-3">
      <div
        role="group"
        aria-label="Filter jadwal servis"
        className="flex min-w-0 flex-1 gap-2 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {chips.map((chip) => {
          const isActive = activeFilter === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(chip.value)}
              className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087e68] focus-visible:ring-offset-2 ${
                isActive
                  ? "border-[#f2bd16] bg-[#f2bd16] text-[#181914]"
                  : "border-[#20211d]/15 bg-[#fffef7] text-[#62645c] hover:border-[#087e68]/40 hover:text-[#181914]"
              }`}
            >
              {chip.dotColor && (
                <span className={`h-2 w-2 rounded-full ${isActive ? "bg-[#fffef7]" : chip.dotColor}`} />
              )}
              <span>{chip.label}</span>
              <span className="motolog-mono text-xs tabular-nums">{chip.count}</span>
            </button>
          );
        })}
      </div>

      <Link
        href="/manage"
        className="hidden min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[#20211d]/15 bg-[#fffef7] px-4 text-sm font-semibold text-[#181914] transition hover:border-[#f2bd16]/60 hover:text-[#087e68] sm:inline-flex"
      >
        <Plus className="h-4 w-4" />
        <span>Komponen</span>
      </Link>
    </div>
  );
}
