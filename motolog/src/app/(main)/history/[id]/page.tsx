"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ComponentItem, ServiceLog, Vehicle } from "@/types/database";
import { BackButton } from "@/components/ui/BackButton";
import { ServiceTimeline } from "@/features/service-logs/ServiceTimeline";
import { QuickServiceModal } from "@/features/service-logs/QuickServiceModal";

export const dynamic = "force-dynamic";

function HistoryPageContent() {
  const params = useParams<{ id: string }>();
  const componentId = params.id;
  const supabase = useMemo(() => createClient(), []);

  const [component, setComponent] = useState<ComponentItem | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [logs, setLogs] = useState<ServiceLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddLog, setShowAddLog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const { data: compData, error: compErr } = await supabase
        .from("components")
        .select("*")
        .eq("id", componentId)
        .single();

      if (compErr || !compData)
        throw compErr ?? new Error("Komponen tidak ditemukan");
      const activeComp = compData as ComponentItem;
      setComponent(activeComp);

      const [{ data: vehData }, { data: logRows, error: logErr }] =
        await Promise.all([
          supabase
            .from("vehicles")
            .select("*")
            .eq("id", activeComp.vehicle_id)
            .single(),
          supabase
            .from("service_logs")
            .select("*")
            .eq("component_id", activeComp.id)
            .order("date", { ascending: false })
            .order("created_at", { ascending: false }),
        ]);

      if (logErr) throw logErr;
      setVehicle((vehData as Vehicle) ?? null);
      setLogs((logRows as ServiceLog[]) ?? []);
    } catch {
      setErrorMsg("Gagal memuat riwayat servis komponen ini.");
    } finally {
      setLoading(false);
    }
  }, [supabase, componentId]);

  useEffect(() => {
    if (componentId) loadHistory();
  }, [componentId, loadHistory]);

  const handleSaveService = async (payload: {
    kmAtService: number;
    date: string;
    cost: number | null;
    note: string | null;
  }) => {
    if (!component || !vehicle) return;
    setSaving(true);
    setErrorMsg(null);

    try {
      const { data: newLog, error: logErr } = await supabase
        .from("service_logs")
        .insert({
          component_id: component.id,
          km_at_service: payload.kmAtService,
          date: payload.date,
          cost: payload.cost,
          note: payload.note,
        })
        .select("*")
        .single();

      if (logErr) throw logErr;

      await supabase
        .from("components")
        .update({
          last_service_km: payload.kmAtService,
          last_service_date: payload.date,
        })
        .eq("id", component.id);

      if (payload.kmAtService > vehicle.current_km) {
        await supabase
          .from("vehicles")
          .update({ current_km: payload.kmAtService })
          .eq("id", vehicle.id);
        setVehicle({ ...vehicle, current_km: payload.kmAtService });
      }

      setLogs((prev) => [newLog as ServiceLog, ...prev]);
      setComponent({
        ...component,
        last_service_km: payload.kmAtService,
        last_service_date: payload.date,
      });
      setShowAddLog(false);
    } catch {
      setErrorMsg("Gagal menambahkan catatan servis.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="motolog-card h-24 animate-pulse" />
        <div className="motolog-card h-56 animate-pulse" />
      </div>
    );
  }

  if (!component) {
    return (
      <div className="space-y-4">
        <BackButton href="/" label="Kembali ke Home" />
        <div className="motolog-card p-6 text-sm text-[#86a89b]">
          {errorMsg ?? "Komponen tidak ditemukan."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton href="/" label="Kembali ke Home" />

        <div className="flex items-center gap-2">
          <Link
            href="/manage"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-zinc-200 transition hover:border-[#34d399]/50 hover:text-[#34d399]"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Komponen</span>
          </Link>

          <button
            type="button"
            onClick={() => setShowAddLog(true)}
            className="motolog-glow inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#34d399] px-3.5 text-xs font-bold text-[#0b1512] transition hover:bg-[#10b981]"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Catat Servis</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-[#f87171]/30 bg-[#f87171]/10 px-4 py-3 text-xs text-[#fca5a5]">
          {errorMsg}
        </div>
      )}

      <section className="motolog-card p-5 sm:p-6">
        <p className="text-xs font-medium uppercase tracking-wider text-[#34d399]">
          Riwayat Servis
        </p>
        <h1 className="mt-1 text-xl font-bold text-white">{component.name}</h1>
        <p className="motolog-mono mt-1.5 text-xs text-[#86a89b]">
          {component.interval_km
            ? `Interval ${component.interval_km.toLocaleString("id-ID")} km`
            : "Tanpa interval KM"}
          {" · "}
          {component.interval_days
            ? `Interval ${component.interval_days} hari`
            : "Tanpa interval hari"}
        </p>
        {component.note && (
          <p className="mt-2 text-xs text-[#86a89b]/80">{component.note}</p>
        )}
      </section>

      <ServiceTimeline logs={logs} />

      {showAddLog && vehicle && (
        <QuickServiceModal
          component={component}
          currentKm={vehicle.current_km}
          saving={saving}
          onClose={() => setShowAddLog(false)}
          onSave={handleSaveService}
        />
      )}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="motolog-card h-24 animate-pulse" />
          <div className="motolog-card h-56 animate-pulse" />
        </div>
      }
    >
      <HistoryPageContent />
    </Suspense>
  );
}