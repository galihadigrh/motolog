"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Vehicle } from "@/types/database";

interface KmSummaryCardProps {
  vehicle: Vehicle;
  lastSyncedLabel: string;
  isOffline?: boolean;
  onOpenUpdateKm: () => void;
}

export function KmSummaryCard({
  vehicle,
  lastSyncedLabel,
  isOffline = false,
  onOpenUpdateKm,
}: KmSummaryCardProps) {
  const [displayKm, setDisplayKm] = useState(vehicle.current_km);
  const prevKmRef = useRef(vehicle.current_km);

  useEffect(() => {
    const start = prevKmRef.current;
    const end = vehicle.current_km;
    if (start === end) return;

    const duration = 350;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayKm(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevKmRef.current = end;
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [vehicle.current_km]);

  return (
    <section className="motolog-card peacock-panel flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 lg:p-8">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-[#181914] sm:text-base">
            {vehicle.name}
          </h2>
          {vehicle.plate && (
            <span className="rounded-full border border-[#f2bd16]/25 bg-[#f2bd16]/10 px-2.5 py-0.5 text-xs font-medium text-[#087e68]">
              {vehicle.plate}
            </span>
          )}
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#62645c]">
          <span
            className={`h-2 w-2 rounded-full ${
              isOffline ? "bg-[#fbbf24]" : "bg-[#f2bd16]"
            }`}
          />
          <RefreshCw className="h-3 w-3" />
          <span>{isOffline ? `Offline · ${lastSyncedLabel}` : lastSyncedLabel}</span>
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="sm:text-right">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#62645c]">
            Jarak tempuh
          </p>
          <p className="motolog-mono text-4xl font-bold tracking-tight text-[#181914] sm:text-5xl">
            {displayKm.toLocaleString("id-ID")}
            <span className="ml-1.5 text-sm font-semibold text-[#087e68]">km</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenUpdateKm}
          className="motolog-glow inline-flex min-h-12 [&_span]:text-slate-950 items-center justify-center gap-2 rounded-2xl bg-[#f2bd16] px-5 text-sm font-bold text-[#181914] transition hover:bg-[#ffcf2e] active:scale-[0.98] sm:min-w-40"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Perbarui km</span>
        </button>
      </div>
    </section>
  );
}
