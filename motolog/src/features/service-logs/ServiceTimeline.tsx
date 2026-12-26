"use client";

import { Calendar, Gauge, Wallet } from "lucide-react";
import { ServiceLog } from "@/types/database";

interface ServiceTimelineProps {
  logs: ServiceLog[];
}

function formatDateID(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export function ServiceTimeline({ logs }: ServiceTimelineProps) {
  if (logs.length === 0) {
    return (
      <section className="motolog-card border-dashed p-8 text-center">
        <p className="text-sm font-medium text-zinc-200">
          Belum ada riwayat servis untuk komponen ini.
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Catatan baru akan muncul otomatis setiap kali kamu menekan &quot;Sudah Ganti&quot;.
        </p>
      </section>
    );
  }

  return (
    <section className="motolog-card p-5 sm:p-6">
      <h2 className="text-base font-bold text-white">Timeline Servis ({logs.length})</h2>

      <ol className="relative mt-5 space-y-5 border-l border-emerald-500/25 pl-5">
        {logs.map((log, index) => (
          <li key={log.id} className="relative">
            <span
              className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#091423] ${
                index === 0
                  ? "bg-[#64dff0] shadow-[0_0_8px_#64dff0]"
                  : "bg-emerald-500/50"
              }`}
            />

            <div className="rounded-xl border border-emerald-500/10 bg-[#091423] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-200">
                  <Calendar className="h-3.5 w-3.5 text-[#64dff0]" />
                  {formatDateID(log.date)}
                </span>

                <span className="motolog-mono inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Gauge className="h-3.5 w-3.5 text-zinc-400" />
                  {log.km_at_service.toLocaleString("id-ID")} km
                </span>
              </div>

              {log.cost !== null && (
                <p className="motolog-mono mt-2 inline-flex items-center gap-1.5 text-xs text-amber-300">
                  <Wallet className="h-3.5 w-3.5" />
                  Rp {log.cost.toLocaleString("id-ID")}
                </p>
              )}

              {log.note && (
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{log.note}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}