"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Wrench } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { calculateReminder } from "@/lib/reminders";
import { ComponentItem, Vehicle } from "@/types/database";
import { KmSummaryCard } from "@/features/dashboard/KmSummaryCard";
import {
  FilterValue,
  StatusFilterBar,
} from "@/features/dashboard/StatusFilterBar";
import { ComponentCard } from "@/features/dashboard/ComponentCard";
import { UpdateKmModal } from "@/features/km-tracker/UpdateKmModal";
import { QuickServiceModal } from "@/features/service-logs/QuickServiceModal";
import { Toast, ToastMessage } from "@/components/ui/Toast";

const CACHE_KEY = "motolog_dashboard_cache_v1";

interface CachedDashboard {
  vehicle: Vehicle | null;
  components: ComponentItem[];
  syncedAt: string;
}

function formatSyncedLabel(isoString: string): string {
  const date = new Date(isoString);
  const time = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
  return `Synced ${time} WIB`;
}

export default function HomePage() {
  const supabase = useMemo(() => createClient(), []);

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [components, setComponents] = useState<ComponentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [lastSyncedLabel, setLastSyncedLabel] = useState("Belum disinkronkan");

  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [showUpdateKm, setShowUpdateKm] = useState(false);
  const [savingKm, setSavingKm] = useState(false);

  const [serviceTarget, setServiceTarget] = useState<ComponentItem | null>(null);
  const [savingService, setSavingService] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (text: string, type: "success" | "error" = "success") => {
      setToast({ id: String(Date.now()), text, type });
    },
    []
  );

  const saveCache = useCallback(
    (nextVehicle: Vehicle | null, nextComponents: ComponentItem[]) => {
      const syncedAt = new Date().toISOString();
      const payload: CachedDashboard = {
        vehicle: nextVehicle,
        components: nextComponents,
        syncedAt,
      };
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
      } catch {
        // Abaikan jika storage penuh / diblokir
      }
      setLastSyncedLabel(formatSyncedLabel(syncedAt));
    },
    []
  );

  const loadDashboard = useCallback(async () => {
    setErrorMsg(null);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: vehicles, error: vehicleErr } = await supabase
        .from("vehicles")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(1);

      if (vehicleErr) throw vehicleErr;

      const activeVehicle = (vehicles?.[0] as Vehicle | undefined) ?? null;
      setVehicle(activeVehicle);

      if (!activeVehicle) {
        setComponents([]);
        saveCache(null, []);
        setIsOffline(false);
        setLoading(false);
        return;
      }

      const { data: compRows, error: compErr } = await supabase
        .from("components")
        .select("*")
        .eq("vehicle_id", activeVehicle.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (compErr) throw compErr;

      const activeComponents = (compRows as ComponentItem[]) ?? [];
      setComponents(activeComponents);
      saveCache(activeVehicle, activeComponents);
      setIsOffline(false);
    } catch {
      // Fallback ke data cache lokal saat offline / gagal fetch
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
          const cached = JSON.parse(raw) as CachedDashboard;
          setVehicle(cached.vehicle);
          setComponents(cached.components);
          setLastSyncedLabel(formatSyncedLabel(cached.syncedAt));
          setIsOffline(true);
        } else {
          setErrorMsg("Gagal memuat data. Cek koneksi internetmu.");
        }
      } catch {
        setErrorMsg("Gagal memuat data. Cek koneksi internetmu.");
      }
    } finally {
      setLoading(false);
    }
  }, [supabase, saveCache]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Hitung status reminder untuk semua komponen aktif
  const enrichedComponents = useMemo(() => {
    const currentKm = vehicle?.current_km ?? 0;
    return components.map((component) => ({
      component,
      reminder: calculateReminder(component, currentKm),
    }));
  }, [components, vehicle]);

  // Hitung jumlah per status untuk filter chip
  const counts = useMemo(() => {
    const result = { all: 0, overdue: 0, warning: 0, safe: 0, log_only: 0 };
    for (const item of enrichedComponents) {
      result.all += 1;
      result[item.reminder.status] += 1;
    }
    return result;
  }, [enrichedComponents]);

  // Filter daftar sesuai chip aktif
  const filteredComponents = useMemo(() => {
    const list =
      activeFilter === "all"
        ? enrichedComponents
        : enrichedComponents.filter(
            (item) => item.reminder.status === activeFilter
          );

    // Urutkan yang paling kritis (overdue -> warning -> safe -> log_only)
    const order = { overdue: 0, warning: 1, safe: 2, log_only: 3 };
    return [...list].sort(
      (a, b) => order[a.reminder.status] - order[b.reminder.status]
    );
  }, [enrichedComponents, activeFilter]);

  const maxLastServiceKm = useMemo(() => {
    return components.reduce(
      (max, c) =>
        c.last_service_km && c.last_service_km > max ? c.last_service_km : max,
      0
    );
  }, [components]);

  const handleSaveKm = async (newTotalKm: number) => {
    if (!vehicle) return;
    setSavingKm(true);
    setErrorMsg(null);
    try {
      const { error } = await supabase
        .from("vehicles")
        .update({ current_km: newTotalKm })
        .eq("id", vehicle.id);

      if (error) throw error;

      const updatedVehicle = { ...vehicle, current_km: newTotalKm };
      setVehicle(updatedVehicle);
      saveCache(updatedVehicle, components);
      setShowUpdateKm(false);
      showToast(`Total KM diperbarui ke ${newTotalKm.toLocaleString("id-ID")} km`);
    } catch {
      showToast("Gagal memperbarui KM. Pastikan koneksi aktif.", "error");
    } finally {
      setSavingKm(false);
    }
  };

  const handleQuickService = async (payload: {
    kmAtService: number;
    date: string;
    cost: number | null;
    note: string | null;
  }) => {
    if (!serviceTarget || !vehicle) return;
    setSavingService(true);
    setErrorMsg(null);

    try {
      // 1. Tambah baris baru ke service_logs
      const { error: logErr } = await supabase.from("service_logs").insert({
        component_id: serviceTarget.id,
        km_at_service: payload.kmAtService,
        date: payload.date,
        cost: payload.cost,
        note: payload.note,
      });
      if (logErr) throw logErr;

      // 2. Reset last_service_km & last_service_date pada komponen
      const { error: compErr } = await supabase
        .from("components")
        .update({
          last_service_km: payload.kmAtService,
          last_service_date: payload.date,
        })
        .eq("id", serviceTarget.id);
      if (compErr) throw compErr;

      // 3. Jika KM servis lebih besar dari odometer saat ini, ikut naikkan current_km
      let nextVehicle = vehicle;
      if (payload.kmAtService > vehicle.current_km) {
        const { error: vehErr } = await supabase
          .from("vehicles")
          .update({ current_km: payload.kmAtService })
          .eq("id", vehicle.id);
        if (vehErr) throw vehErr;
        nextVehicle = { ...vehicle, current_km: payload.kmAtService };
        setVehicle(nextVehicle);
      }

      const nextComponents = components.map((c) =>
        c.id === serviceTarget.id
          ? {
              ...c,
              last_service_km: payload.kmAtService,
              last_service_date: payload.date,
            }
          : c
      );
      setComponents(nextComponents);
      saveCache(nextVehicle, nextComponents);

      const nextKmText = serviceTarget.interval_km
        ? ` • sisa ${serviceTarget.interval_km.toLocaleString("id-ID")} km`
        : "";
      const targetName = serviceTarget.name;

      setServiceTarget(null);
      showToast(`${targetName} diperbarui${nextKmText}`);
    } catch {
      showToast("Gagal mencatat servis. Coba lagi saat online.", "error");
    } finally {
      setSavingService(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="motolog-card h-28 animate-pulse" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="motolog-card h-40 animate-pulse" />
          <div className="motolog-card h-40 animate-pulse" />
        </div>
      </div>
    );
  }

  // Empty state jika user belum menambahkan kendaraan
  if (!vehicle) {
    return (
      <section className="motolog-card flex flex-col items-center justify-center border-dashed p-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#34d399]/10 text-[#34d399]">
          <Wrench className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-white">
          Belum ada kendaraan terdaftar
        </h1>
        <p className="mt-1 max-w-sm text-sm text-[#86a89b]">
          Tambahkan motormu dulu untuk mulai memantau jadwal ganti oli dan
          komponen.
        </p>
        <Link
          href="/manage"
          className="motolog-glow mt-5 inline-flex h-11 items-center gap-2 rounded-2xl bg-[#34d399] px-5 text-sm font-bold text-[#0b1512] transition hover:bg-[#10b981]"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Tambah Kendaraan</span>
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="rounded-2xl border border-[#f87171]/30 bg-[#f87171]/10 px-4 py-3 text-xs text-[#fca5a5]">
          {errorMsg}
        </div>
      )}

      <KmSummaryCard
        vehicle={vehicle}
        lastSyncedLabel={lastSyncedLabel}
        isOffline={isOffline}
        onOpenUpdateKm={() => setShowUpdateKm(true)}
      />

      <StatusFilterBar
        activeFilter={activeFilter}
        counts={counts}
        onChange={setActiveFilter}
      />

      {components.length === 0 ? (
        <section className="motolog-card flex flex-col items-center justify-center border-dashed p-10 text-center">
          <p className="text-sm font-medium text-white">
            Belum ada komponen tercatat.
          </p>
          <p className="mt-1 text-xs text-[#86a89b]">
            Tambahkan komponen manual seperti Oli Mesin, Filter Oli, atau Rantai.
          </p>
          <Link
            href="/manage"
            className="motolog-glow mt-5 inline-flex h-11 items-center gap-2 rounded-2xl bg-[#34d399] px-5 text-sm font-bold text-[#0b1512] transition hover:bg-[#10b981]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Tambah Komponen</span>
          </Link>
        </section>
      ) : filteredComponents.length === 0 ? (
        <section className="motolog-card p-8 text-center text-sm text-[#86a89b]">
          Tidak ada komponen pada status ini.
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredComponents.map(({ component, reminder }) => (
            <ComponentCard
              key={component.id}
              component={component}
              reminder={reminder}
              onQuickService={setServiceTarget}
            />
          ))}
        </section>
      )}

      {/* FAB khusus mobile */}
      <Link
        href="/manage"
        aria-label="Tambah Komponen"
        className="motolog-glow fixed bottom-20 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#34d399] text-[#0b1512] transition hover:bg-[#10b981] sm:hidden"
      >
        <Plus className="h-6 w-6 stroke-[2.5]" />
      </Link>

      {showUpdateKm && (
        <UpdateKmModal
          currentKm={vehicle.current_km}
          maxLastServiceKm={maxLastServiceKm}
          saving={savingKm}
          onClose={() => setShowUpdateKm(false)}
          onSave={handleSaveKm}
        />
      )}

      {serviceTarget && (
        <QuickServiceModal
          component={serviceTarget}
          currentKm={vehicle.current_km}
          saving={savingService}
          onClose={() => setServiceTarget(null)}
          onSave={handleQuickService}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}