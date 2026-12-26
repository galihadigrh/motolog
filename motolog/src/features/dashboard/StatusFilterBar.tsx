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
    { value: "overdue", label: "Terlambat", dotColor: "bg-[#f87171]", count: counts.overdue },
    { value: "warning", label: "Waspada", dotColor: "bg-[#fbbf24]", count: counts.warning },
    { value: "safe", label: "Aman", dotColor: "bg-[#f2bd16]", count: counts.safe },
  ];

  if (counts.log_only > 0) {
    chips.push({
      value: "log_only",
      label: "Catatan",
      dotColor: "bg-zinc-400",
      count: counts.log_only,
    });
  }

  const activeIndex = Math.max(
    0,
    chips.findIndex((c) => c.value === activeFilter)
  );

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="relative flex-1 overflow-x-auto pb-1">
        <div
          className="relative grid min-w-full rounded-2xl border border-[#20211d]/15 bg-[#f1eed8] p-1 backdrop-blur-sm sm:min-w-max sm:rounded-full"
          style={{
            gridTemplateColumns: `repeat(${chips.length}, minmax(108px, 1fr))`,
          }}
        >
          {/* Sliding pill */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 top-1 rounded-xl bg-[#f2bd16] shadow-[0_2px_12px_rgba(8,126,104,0.14)] transition-transform duration-200 ease-out sm:rounded-full"
            style={{
              width: `calc((100% - 0.5rem) / ${chips.length})`,
              left: "0.25rem",
              transform: `translateX(${activeIndex * 100}%)`,
            }}
          />

          {chips.map((chip) => {
            const isActive = activeFilter === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange(chip.value)}
                className={`relative z-10 min-h-11 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                  isActive
                    ? "font-semibold text-[#181914]"
                    : "text-[#62645c] hover:text-[#181914]"
                }`}
              >
                {chip.dotColor && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? "bg-[#f1eed8]" : chip.dotColor
                    }`}
                  />
                )}
                <span>{chip.label}</span>
                <span className="motolog-mono text-[11px] opacity-75">
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <Link
        href="/manage"
        className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[#20211d]/15 bg-[#fffef7] px-4 py-2 text-xs font-semibold text-[#181914] transition hover:border-[#f2bd16]/50 hover:text-[#087e68] sm:inline-flex"
      >
        <Plus className="h-4 w-4" />
        <span>Komponen</span>
      </Link>
    </div>
  );
}
