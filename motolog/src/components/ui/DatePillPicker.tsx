"use client";

import { useMemo, useRef } from "react";
import { Calendar } from "lucide-react";

interface DatePillPickerProps {
  value: string; // format YYYY-MM-DD
  onChange: (dateStr: string) => void;
  label?: string;
}

const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function toIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseIsoUtc(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function getTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatReadableDate(dateStr: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseIsoUtc(dateStr));
}

export function DatePillPicker({
  value,
  onChange,
  label = "Tanggal",
}: DatePillPickerProps) {
  const nativeInputRef = useRef<HTMLInputElement | null>(null);
  const todayIso = useMemo(() => getTodayIso(), []);

  // Buat deretan 7 hari dengan tanggal aktif sebagai patokan minggu
  const weekDays = useMemo(() => {
    const anchor = value ? parseIsoUtc(value) : parseIsoUtc(todayIso);
    const dayOfWeek = anchor.getUTCDay(); // 0=Min ... 6=Sab
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(anchor);
    monday.setUTCDate(anchor.getUTCDate() + diffToMonday);

    return Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(monday);
      dt.setUTCDate(monday.getUTCDate() + i);
      const iso = toIsoDate(dt);
      return {
        iso,
        dayName: DAY_LABELS[dt.getUTCDay()],
        dayNumber: dt.getUTCDate(),
        isToday: iso === todayIso,
      };
    });
  }, [value, todayIso]);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-zinc-400">{label}</p>
          <p className="text-xs font-semibold text-zinc-100">
            {formatReadableDate(value || todayIso)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => nativeInputRef.current?.showPicker?.() ?? nativeInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-[#64dff0]/40 hover:text-[#64dff0]"
        >
          <Calendar className="h-3.5 w-3.5" />
          <span>Pilih tanggal lain</span>
        </button>

        <input
          ref={nativeInputRef}
          type="date"
          value={value}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {weekDays.map((day) => {
          const isActive = day.iso === value;
          return (
            <button
              key={day.iso}
              type="button"
              onClick={() => onChange(day.iso)}
              className={`flex flex-col items-center justify-center rounded-2xl py-2 transition-all duration-200 ease-out ${
                isActive
                  ? "scale-105 bg-[#64dff0] text-[#081626] shadow-[0_4px_14px_rgba(52,211,153,0.28)]"
                  : day.isToday
                  ? "border border-[#64dff0]/45 bg-white/[0.04] text-zinc-100 hover:bg-white/[0.08]"
                  : "border border-white/[0.06] bg-white/[0.02] text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200"
              }`}
            >
              <span className="text-[10px] font-medium opacity-80">
                {day.dayName}
              </span>
              <span className="motolog-mono mt-0.5 text-sm font-bold">
                {day.dayNumber}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}