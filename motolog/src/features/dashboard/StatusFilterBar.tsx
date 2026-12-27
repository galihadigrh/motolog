"use client";

import Link from "next/link";
import { ChevronDown, Plus } from "lucide-react";
import { ReminderStatus } from "@/types/database";

export type FilterValue = "all" | "attention" | ReminderStatus;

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
  const attentionCount = counts.overdue + counts.warning;
  const chips: { value: FilterValue; label: string; dotColor?: string; count: number }[] = [
    { value: "all", label: "Semua", count: counts.all },
    { value: "attention", label: "Perlu servis", dotColor: "bg-[#b42318]", count: attentionCount },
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
    <div className="flex w-full flex-col gap-2 md:flex-row md:items-center md:gap-3">
      <div
        role="group"
        aria-label="Filter utama jadwal servis"
        className="grid grid-cols-3 gap-2 md:hidden"
      >
        {[
          { value: "all" as const, label: "Semua", count: counts.all },
          { value: "attention" as const, label: "Perlu servis", count: attentionCount },
          { value: "safe" as const, label: "Aman", count: counts.safe },
        ].map((chip) => {
          const isActive = activeFilter === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(chip.value)}
              className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1 rounded-full border px-2 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087e68] focus-visible:ring-offset-2 sm:text-xs ${
                isActive
                  ? "border-[#f2bd16] bg-[#f2bd16] text-[#181914]"
                  : "border-[#20211d]/15 bg-[#fffef7] text-[#62645c] hover:border-[#087e68]/40 hover:text-[#181914]"
              }`}
            >
              <span className="truncate">{chip.label}</span>
              <span className="motolog-mono shrink-0 text-[10px] tabular-nums sm:text-xs">
                {chip.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative md:hidden">
        <label htmlFor="additional-status-filter" className="sr-only">
          Filter status lainnya
        </label>
        <select
          id="additional-status-filter"
          value={
            activeFilter === "overdue" ||
            activeFilter === "warning" ||
            activeFilter === "log_only"
              ? activeFilter
              : ""
          }
          onChange={(event) => {
            if (event.target.value) onChange(event.target.value as FilterValue);
          }}
          className="h-11 w-full appearance-none rounded-xl border border-[#20211d]/15 bg-[#fffef7] px-3 pr-10 text-sm font-medium text-[#62645c] outline-none transition hover:border-[#087e68]/40 focus-visible:border-[#087e68]"
        >
          <option value="">Filter status lainnya</option>
          <option value="overdue">Terlambat ({counts.overdue})</option>
          <option value="warning">Waspada ({counts.warning})</option>
          {counts.log_only > 0 && (
            <option value="log_only">Catatan ({counts.log_only})</option>
          )}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#087e68]"
        />
      </div>

      <div
        role="group"
        aria-label="Semua filter jadwal servis"
        className="hidden min-w-0 flex-1 gap-2 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex"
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
        className="hidden min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[#20211d]/15 bg-[#fffef7] px-4 text-sm font-semibold text-[#181914] transition hover:border-[#f2bd16]/60 hover:text-[#087e68] md:inline-flex"
      >
        <Plus className="h-4 w-4" />
        <span>Komponen</span>
      </Link>
    </div>
  );
}
