"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Plus, Wrench, ArrowUpRight, ShieldCheck, AlertTriangle } from "lucide-react";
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
import { WelcomeSplash } from "@/components/ui/WelcomeSplash";

const CACHE_KEY = "motolog_dashboard_cache_v3";
const SELECTED_VEHICLE_KEY = "motolog_selected_vehicle_id";

interface CachedDashboard {
  vehicles: Vehicle[];
  componentsByVehicle: Record<string, ComponentItem[]>;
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

  const [showSplash, setShowSplash] = useState(true);
  const [greetingName, setGreetingName] = useState("pengendara");

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null
  );
  const selectedVehicleIdRef = useRef<string | null>(null);
  selectedVehicleIdRef.current = selectedVehicleId;

  const [componentsByVehicle, setComponentsByVehicle] = useState<
    Record<string, ComponentItem[]>
  >({});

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

  const handleFinishSplash = useCallback(() => {
    setShowSplash(false);
  }, []);

  const showToast = useCallback(
    (text: string, type: "success" | "error" = "success") => {
      setToast({ id: String(Date.now()), text, type });
    },
    []
  );

  const persistSelectedVehicle = useCallback((id: string | null) => {
    try {
      if (id) {
        localStorage.setItem(SELECTED_VEHICLE_KEY, id);
      } else {
        localStorage.removeItem(SELECTED_VEHICLE_KEY);
      }
    } catch {
      // Abaikan jika storage diblokir
    }
  }, []);

  const saveCache = useCallback(
    (
      nextVehicles: Vehicle[],
      nextComponentsMap: Record<string, ComponentItem[]>
    ) => {
      const syncedAt = new Date().toISOString();
      const payload: CachedDashboard = {
        vehicles: nextVehicles,
        componentsByVehicle: nextComponentsMap,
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

      const accountName =
        user.user_metadata?.display_name ||
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "pengendara";
      setGreetingName(String(accountName));

      const { data: vehicleRows, error: vehicleErr } = await supabase
        .from("vehicles")
        .select("*")
        .order("created_at", { ascending: true });

      if (vehicleErr) throw vehicleErr;

      const allVehicles = (vehicleRows as Vehicle[]) ?? [];
      setVehicles(allVehicles);

      if (allVehicles.length === 0) {
        setSelectedVehicleId(null);
        persistSelectedVehicle(null);
        setComponentsByVehicle({});
        saveCache([], {});
        setIsOffline(false);
        setLoading(false);
        return;
      }

      const vehicleIds = allVehicles.map((v) => v.id);
      const { data: compRows, error: compErr } = await supabase
        .from("components")
        .select("*")
        .in("vehicle_id", vehicleIds)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (compErr) throw compErr;

      const grouped: Record<string, ComponentItem[]> = {};
      for (const v of allVehicles) {
        grouped[v.id] = [];
      }
      for (const row of (compRows as ComponentItem[]) ?? []) {
        if (!grouped[row.vehicle_id]) grouped[row.vehicle_id] = [];
        grouped[row.vehicle_id].push(row);
      }

      let savedId: string | null = null;
      try {
        savedId = localStorage.getItem(SELECTED_VEHICLE_KEY);
      } catch {
        savedId = null;
      }

      const preferredId = selectedVehicleIdRef.current ?? savedId;
      const nextSelectedId =
        preferredId && allVehicles.some((v) => v.id === preferredId)
          ? preferredId
          : allVehicles[0].id;

      setComponentsByVehicle(grouped);
      setSelectedVehicleId(nextSelectedId);
      persistSelectedVehicle(nextSelectedId);
      saveCache(allVehicles, grouped);
      setIsOffline(false);
    } catch {
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
          const cached = JSON.parse(raw) as CachedDashboard;
          const cachedVehicles = cached.vehicles ?? [];
          setVehicles(cachedVehicles);
          setComponentsByVehicle(cached.componentsByVehicle ?? {});

          let savedId: string | null = null;
          try {
            savedId = localStorage.getItem(SELECTED_VEHICLE_KEY);
          } catch {
            savedId = null;
          }

          const fallbackId =
            savedId && cachedVehicles.some((v) => v.id === savedId)
              ? savedId
              : cachedVehicles[0]?.id ?? null;

          setSelectedVehicleId(fallbackId);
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
  }, [supabase, saveCache, persistSelectedVehicle]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const activeVehicle = useMemo(() => {
    if (vehicles.length === 0) return null;
    return (
      vehicles.find((v) => v.id === selectedVehicleId) ?? vehicles[0] ?? null
    );
  }, [vehicles, selectedVehicleId]);

  const activeComponents = useMemo(() => {
    if (!activeVehicle) return [];
    return componentsByVehicle[activeVehicle.id] ?? [];
  }, [activeVehicle, componentsByVehicle]);

  const handleSelectVehicle = (nextId: string) => {
    setSelectedVehicleId(nextId);
    persistSelectedVehicle(nextId);
    setActiveFilter("all");
  };

  const enrichedComponents = useMemo(() => {
    const currentKm = activeVehicle?.current_km ?? 0;
    return activeComponents.map((component) => ({
      component,
      reminder: calculateReminder(component, currentKm),
    }));
  }, [activeComponents, activeVehicle]);

  const counts = useMemo(() => {
    const result = { all: 0, overdue: 0, warning: 0, safe: 0, log_only: 0 };
    for (const item of enrichedComponents) {
      result.all += 1;
      result[item.reminder.status] += 1;
    }
    return result;
  }, [enrichedComponents]);

  const filteredComponents = useMemo(() => {
    const list =
      activeFilter === "all"
        ? enrichedComponents
        : enrichedComponents.filter(
            (item) => item.reminder.status === activeFilter
          );

    const order = { overdue: 0, warning: 1, safe: 2, log_only: 3 };
    return [...list].sort(
      (a, b) => order[a.reminder.status] - order[b.reminder.status]
    );
  }, [enrichedComponents, activeFilter]);

  const maxLastServiceKm = useMemo(() => {
    return activeComponents.reduce(
      (max, c) =>
        c.last_service_km && c.last_service_km > max ? c.last_service_km : max,
      0
    );
  }, [activeComponents]);

  const handleSaveKm = async (newTotalKm: number) => {
    if (!activeVehicle) return;
    setSavingKm(true);
    setErrorMsg(null);
    try {
      const { error } = await supabase
        .from("vehicles")
        .update({ current_km: newTotalKm })
        .eq("id", activeVehicle.id);

      if (error) throw error;

      const updatedVehicle = { ...activeVehicle, current_km: newTotalKm };
      const nextVehicles = vehicles.map((v) =>
        v.id === activeVehicle.id ? updatedVehicle : v
      );
      setVehicles(nextVehicles);
      saveCache(nextVehicles, componentsByVehicle);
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
    if (!serviceTarget || !activeVehicle) return;
    setSavingService(true);
    setErrorMsg(null);

    try {
      const { error: logErr } = await supabase.from("service_logs").insert({
        component_id: serviceTarget.id,
        km_at_service: payload.kmAtService,
        date: payload.date,
        cost: payload.cost,
        note: payload.note,
      });
      if (logErr) throw logErr;

      const { error: compErr } = await supabase
        .from("components")
        .update({
          last_service_km: payload.kmAtService,
          last_service_date: payload.date,
        })
        .eq("id", serviceTarget.id);
      if (compErr) throw compErr;

      let nextVehicles = vehicles;
      if (payload.kmAtService > activeVehicle.current_km) {
        const { error: vehErr } = await supabase
          .from("vehicles")
          .update({ current_km: payload.kmAtService })
          .eq("id", activeVehicle.id);
        if (vehErr) throw vehErr;
        nextVehicles = vehicles.map((v) =>
          v.id === activeVehicle.id
            ? { ...v, current_km: payload.kmAtService }
            : v
        );
        setVehicles(nextVehicles);
      }

      const nextVehicleComponents = activeComponents.map((c) =>
        c.id === serviceTarget.id
          ? {
              ...c,
              last_service_km: payload.kmAtService,
              last_service_date: payload.date,
            }
          : c
      );

      const nextMap = {
        ...componentsByVehicle,
        [activeVehicle.id]: nextVehicleComponents,
      };
      setComponentsByVehicle(nextMap);
      saveCache(nextVehicles, nextMap);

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
      <>
        {showSplash && <WelcomeSplash onFinish={handleFinishSplash} />}
        <div className="space-y-4">
          <div className="motolog-card h-28 animate-pulse" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="motolog-card h-40 animate-pulse" />
            <div className="motolog-card h-40 animate-pulse" />
          </div>
        </div>
      </>
    );
  }

  if (!activeVehicle) {
    return (
      <>
        {showSplash && <WelcomeSplash onFinish={handleFinishSplash} />}
        <section className="motolog-card flex flex-col items-center justify-center border-dashed p-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f2bd16]/10 text-[#087e68]">
            <Wrench className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-[#181914]">
            Belum ada kendaraan terdaftar
          </h1>
          <p className="mt-1 max-w-sm text-sm text-[#62645c]">
            Tambahkan motormu dulu untuk mulai memantau jadwal ganti oli dan
            komponen.
          </p>
          <Link
            href="/manage"
            className="motolog-glow mt-5 inline-flex h-11 items-center gap-2 rounded-2xl bg-[#f2bd16] px-5 text-sm font-bold text-[#181914] transition hover:bg-[#ffcf2e]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Tambah Motor</span>
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      {showSplash && <WelcomeSplash onFinish={handleFinishSplash} />}

      <div className="space-y-8 lg:space-y-10">
        {errorMsg && (
          <div className="rounded-2xl border border-[#f87171]/30 bg-[#f87171]/10 px-4 py-3 text-xs text-[#b42318]">
            {errorMsg}
          </div>
        )}

        <section className="space-y-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#9aa1a8]">Garasimu, ringkas dan terpantau</p>
              <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-[#181914] sm:text-3xl">
                Hai, {greetingName}
              </h1>
            </div>
            {vehicles.length > 1 ? (
              <div className="relative max-w-[48%]">
                <label htmlFor="home-vehicle-select" className="sr-only">Pilih Motor</label>
                <select id="home-vehicle-select" value={activeVehicle.id} onChange={(e) => handleSelectVehicle(e.target.value)} className="h-11 max-w-full appearance-none rounded-xl border border-[#20211d]/15 bg-[#fffef7] pl-3 pr-8 text-xs font-semibold text-[#181914] outline-none transition hover:border-[#f2bd16]/40 focus:border-[#f2bd16]">
                  {vehicles.map((v) => <option key={v.id} value={v.id} className="bg-[#f1eed8]">{v.name}{v.plate ? ` (${v.plate})` : ""}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#087e68]" />
              </div>
            ) : <span className="text-xs text-[#9aa1a8]">{activeVehicle.plate ?? "Motor aktif"}</span>}
          </div>

          <KmSummaryCard vehicle={activeVehicle} lastSyncedLabel={lastSyncedLabel} isOffline={isOffline} onOpenUpdateKm={() => setShowUpdateKm(true)} />
        </section>

        <section aria-label="Ringkasan status servis" className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <button
            type="button"
            aria-label={`Tampilkan ${counts.overdue} komponen terlambat`}
            aria-pressed={activeFilter === "overdue"}
            disabled={counts.overdue === 0}
            onClick={() => setActiveFilter("overdue")}
            className={`motolog-card min-h-[112px] min-w-0 p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b42318] focus-visible:ring-offset-2 disabled:cursor-default sm:p-4 ${
              activeFilter === "overdue"
                ? "border-[#b42318]/35 bg-[#b42318]/[0.04]"
                : "hover:border-[#b42318]/30"
            }`}
          >
            <div className="flex items-center gap-1.5 text-[#b42318]"><AlertTriangle aria-hidden="true" className="h-4 w-4" /><span className="text-[10px] font-semibold uppercase tracking-wide sm:text-xs">Terlambat</span></div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-[#181914]">{counts.overdue}</p>
            <p className="mt-0.5 text-[10px] text-[#9aa1a8] sm:text-xs">perlu dicek</p>
          </button>
          <button
            type="button"
            aria-label={`Tampilkan ${counts.warning} komponen waspada`}
            aria-pressed={activeFilter === "warning"}
            disabled={counts.warning === 0}
            onClick={() => setActiveFilter("warning")}
            className={`motolog-card min-h-[112px] min-w-0 p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87900] focus-visible:ring-offset-2 disabled:cursor-default sm:p-4 ${
              activeFilter === "warning"
                ? "border-[#a87900]/35 bg-[#a87900]/[0.04]"
                : "hover:border-[#a87900]/30"
            }`}
          >
            <div className="flex items-center gap-1.5 text-[#8b5d00]"><ArrowUpRight aria-hidden="true" className="h-4 w-4" /><span className="text-[10px] font-semibold uppercase tracking-wide sm:text-xs">Waspada</span></div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-[#181914]">{counts.warning}</p>
            <p className="mt-0.5 text-[10px] text-[#9aa1a8] sm:text-xs">segera servis</p>
          </button>
          <button
            type="button"
            aria-label={`Tampilkan ${counts.safe} komponen aman`}
            aria-pressed={activeFilter === "safe"}
            disabled={counts.safe === 0}
            onClick={() => setActiveFilter("safe")}
            className={`motolog-card min-h-[112px] min-w-0 p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087e68] focus-visible:ring-offset-2 disabled:cursor-default sm:p-4 ${
              activeFilter === "safe"
                ? "border-[#087e68]/35 bg-[#087e68]/[0.04]"
                : "hover:border-[#087e68]/30"
            }`}
          >
            <div className="flex items-center gap-1.5 text-[#087e68]"><ShieldCheck aria-hidden="true" className="h-4 w-4" /><span className="text-[10px] font-semibold uppercase tracking-wide sm:text-xs">Aman</span></div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-[#181914]">{counts.safe}</p>
            <p className="mt-0.5 text-[10px] text-[#9aa1a8] sm:text-xs">terpantau baik</p>
          </button>
        </section>

        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-[0.16em] text-[#9aa1a8]">Berikutnya untuk motormu</p>
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Jadwal servis</h2>
          </div>
          <Link href="/manage" className="flex min-h-11 items-center gap-1 text-sm text-cyan-200 sm:hidden">
            <Plus size={16} /> Komponen
          </Link>
        </div>
        <StatusFilterBar
          activeFilter={activeFilter}
          counts={counts}
          onChange={setActiveFilter}
        />

        {activeComponents.length === 0 ? (
          <section className="motolog-card flex flex-col items-center justify-center border-dashed p-10 text-center">
            <p className="text-sm font-medium text-[#181914]">
              Belum ada komponen tercatat untuk {activeVehicle.name}.
            </p>
            <p className="mt-1 text-xs text-[#62645c]">
              Tambahkan komponen manual seperti Oli Mesin, Filter Oli, atau
              Rantai.
            </p>
            <Link
              href="/manage"
              className="motolog-glow mt-5 inline-flex h-11 items-center gap-2 rounded-2xl bg-[#f2bd16] px-5 text-sm font-bold text-[#181914] transition hover:bg-[#ffcf2e]"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Tambah Komponen</span>
            </Link>
          </section>
        ) : filteredComponents.length === 0 ? (
          <section className="motolog-card p-8 text-center text-sm text-[#62645c]">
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


        {showUpdateKm && (
          <UpdateKmModal
            currentKm={activeVehicle.current_km}
            maxLastServiceKm={maxLastServiceKm}
            saving={savingKm}
            onClose={() => setShowUpdateKm(false)}
            onSave={handleSaveKm}
          />
        )}

        {serviceTarget && (
          <QuickServiceModal
            component={serviceTarget}
            currentKm={activeVehicle.current_km}
            saving={savingService}
            onClose={() => setServiceTarget(null)}
            onSave={handleQuickService}
          />
        )}

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </>
  );
}
