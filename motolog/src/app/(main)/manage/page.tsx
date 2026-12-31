"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Download,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { downloadJsonBackup } from "@/lib/exportJson";
import { calculateReminder } from "@/lib/reminders";
import { ComponentItem, ServiceLog, Vehicle } from "@/types/database";
import { BackButton } from "@/components/ui/BackButton";
import { ConfirmDeleteModal } from "@/components/ui/ConfirmDeleteModal";
import { VehicleForm } from "@/features/vehicles/VehicleForm";
import {
  ComponentForm,
  ComponentFormPayload,
} from "@/features/components-crud/ComponentForm";

interface ActionMenuProps {
  label: string;
  onEdit: () => void;
  onDelete: () => void;
}

function ActionMenu({ label, onEdit, onDelete }: ActionMenuProps) {
  return (
    <details className="relative">
      <summary
        aria-label={`Aksi untuk ${label}`}
        className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-xl border-2 border-[#181914] bg-[#f1eed8] text-[#303129] transition hover:border-[#f2bd16]/50 hover:text-[#087e68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087e68] focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden"
      >
        <MoreHorizontal aria-hidden="true" className="h-5 w-5" />
      </summary>
      <div className="absolute right-0 top-full z-50 mt-1.5 min-w-40 rounded-xl border-2 border-[#181914] bg-[#fffef7] p-1.5 shadow-[0_4px_0_#181914]">
        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.closest("details")?.removeAttribute("open");
            onEdit();
          }}
          className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#303129] transition hover:bg-[#f1eed8] hover:text-[#087e68]"
        >
          <Pencil aria-hidden="true" className="h-4 w-4" />
          Edit
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.closest("details")?.removeAttribute("open");
            onDelete();
          }}
          className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#b42318] transition hover:bg-[#f87171]/10"
        >
          <Trash2 aria-hidden="true" className="h-4 w-4" />
          Hapus
        </button>
      </div>
    </details>
  );
}

export default function ManagePage() {
  const supabase = useMemo(() => createClient(), []);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [componentsByVehicle, setComponentsByVehicle] = useState<
    Record<string, ComponentItem[]>
  >({});
  const [expandedVehicles, setExpandedVehicles] = useState<
    Record<string, boolean>
  >({});

  const [loading, setLoading] = useState(true);
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [deleteVehicleTarget, setDeleteVehicleTarget] =
    useState<Vehicle | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState(false);

  const [activeComponentVehicleId, setActiveComponentVehicleId] = useState<
    string | null
  >(null);
  const [savingComponent, setSavingComponent] = useState(false);
  const [editingComponent, setEditingComponent] =
    useState<ComponentItem | null>(null);
  const [deleteComponentTarget, setDeleteComponentTarget] =
    useState<ComponentItem | null>(null);
  const [deletingComponent, setDeletingComponent] = useState(false);

  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: vehicleRows, error: vErr } = await supabase
        .from("vehicles")
        .select("*")
        .order("created_at", { ascending: true });

      if (vErr) throw vErr;
      const allVehicles = (vehicleRows as Vehicle[]) ?? [];
      setVehicles(allVehicles);

      if (allVehicles.length === 0) {
        setComponentsByVehicle({});
        setActiveComponentVehicleId(null);
        setLoading(false);
        return;
      }

      const vehicleIds = allVehicles.map((v) => v.id);
      const { data: compRows, error: cErr } = await supabase
        .from("components")
        .select("*")
        .in("vehicle_id", vehicleIds)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (cErr) throw cErr;

      const grouped: Record<string, ComponentItem[]> = {};
      const nextExpanded: Record<string, boolean> = {};
      for (const v of allVehicles) {
        grouped[v.id] = [];
        nextExpanded[v.id] = expandedVehicles[v.id] ?? true;
      }
      for (const row of (compRows as ComponentItem[]) ?? []) {
        if (!grouped[row.vehicle_id]) grouped[row.vehicle_id] = [];
        grouped[row.vehicle_id].push(row);
      }

      setComponentsByVehicle(grouped);
      setExpandedVehicles(nextExpanded);
      setActiveComponentVehicleId((prev) =>
        prev && allVehicles.some((v) => v.id === prev) ? prev : allVehicles[0].id
      );
    } catch {
      setFeedback({ type: "err", text: "Gagal memuat data. Cek koneksimu." });
    } finally {
      setLoading(false);
    }
  }, [supabase, expandedVehicles]);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase]);

  const toggleVehicleBranch = (vehicleId: string) => {
    setExpandedVehicles((prev) => ({
      ...prev,
      [vehicleId]: !(prev[vehicleId] ?? true),
    }));
  };

  // Tambah motor baru (form utama) atau simpan edit motor
  const handleSaveVehicle = async (payload: {
    name: string;
    plate: string | null;
    current_km: number;
  }) => {
    setSavingVehicle(true);
    setFeedback(null);
    try {
      const {
        data: { user },
        error: authErr,
      } = await supabase.auth.getUser();

      if (authErr || !user) {
        setFeedback({
          type: "err",
          text: "Sesi login tidak ditemukan. Silakan login ulang dulu.",
        });
        return;
      }

      if (editingVehicle) {
        const { data, error } = await supabase
          .from("vehicles")
          .update(payload)
          .eq("id", editingVehicle.id)
          .select("*")
          .single();
        if (error) throw error;

        const updated = data as Vehicle;
        setVehicles((prev) =>
          prev.map((v) => (v.id === updated.id ? updated : v))
        );
        setEditingVehicle(null);
        setFeedback({ type: "ok", text: "Data motor berhasil diperbarui." });
      } else {
        const { data, error } = await supabase
          .from("vehicles")
          .insert({
            ...payload,
            user_id: user.id,
          })
          .select("*")
          .single();
        if (error) throw error;

        const created = data as Vehicle;
        setVehicles((prev) => [...prev, created]);
        setComponentsByVehicle((prev) => ({ ...prev, [created.id]: [] }));
        setExpandedVehicles((prev) => ({ ...prev, [created.id]: true }));
        setActiveComponentVehicleId(created.id);
        setFeedback({ type: "ok", text: "Motor baru berhasil ditambahkan." });
      }
    } catch {
      setFeedback({ type: "err", text: "Gagal menyimpan data motor." });
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleConfirmDeleteVehicle = async () => {
    if (!deleteVehicleTarget || deletingVehicle) return;
    setDeletingVehicle(true);
    setFeedback(null);
    try {
      const { error } = await supabase
        .from("vehicles")
        .delete()
        .eq("id", deleteVehicleTarget.id);
      if (error) throw error;

      const remaining = vehicles.filter((v) => v.id !== deleteVehicleTarget.id);
      setVehicles(remaining);
      setComponentsByVehicle((prev) => {
        const copy = { ...prev };
        delete copy[deleteVehicleTarget.id];
        return copy;
      });
      if (editingVehicle?.id === deleteVehicleTarget.id) {
        setEditingVehicle(null);
      }
      if (activeComponentVehicleId === deleteVehicleTarget.id) {
        setActiveComponentVehicleId(remaining[0]?.id ?? null);
        setEditingComponent(null);
      }
      setDeleteVehicleTarget(null);
      setFeedback({ type: "ok", text: "Motor berhasil dihapus." });
    } catch {
      setFeedback({ type: "err", text: "Gagal menghapus motor." });
    } finally {
      setDeletingVehicle(false);
    }
  };

  const activeComponentVehicle = useMemo(() => {
    if (vehicles.length === 0) return null;
    return (
      vehicles.find((v) => v.id === activeComponentVehicleId) ?? vehicles[0]
    );
  }, [vehicles, activeComponentVehicleId]);

  const handleSaveComponent = async (payload: ComponentFormPayload) => {
    const targetVehicleId = editingComponent?.vehicle_id ?? activeComponentVehicle?.id;
    if (!targetVehicleId) return;

    setSavingComponent(true);
    setFeedback(null);

    try {
      if (editingComponent) {
        const { data, error } = await supabase
          .from("components")
          .update(payload)
          .eq("id", editingComponent.id)
          .select("*")
          .single();
        if (error) throw error;

        const updatedComp = data as ComponentItem;
        setComponentsByVehicle((prev) => ({
          ...prev,
          [updatedComp.vehicle_id]: (prev[updatedComp.vehicle_id] ?? []).map(
            (item) => (item.id === updatedComp.id ? updatedComp : item)
          ),
        }));
        setEditingComponent(null);
        setFeedback({ type: "ok", text: "Komponen berhasil diperbarui." });
      } else {
        const { data, error } = await supabase
          .from("components")
          .insert({
            ...payload,
            vehicle_id: targetVehicleId,
          })
          .select("*")
          .single();
        if (error) throw error;

        const createdComp = data as ComponentItem;
        setComponentsByVehicle((prev) => ({
          ...prev,
          [targetVehicleId]: [createdComp, ...(prev[targetVehicleId] ?? [])],
        }));
        setExpandedVehicles((prev) => ({ ...prev, [targetVehicleId]: true }));
        setFeedback({
          type: "ok",
          text: "Komponen baru berhasil ditambahkan.",
        });
      }
    } catch {
      setFeedback({ type: "err", text: "Gagal menyimpan komponen." });
    } finally {
      setSavingComponent(false);
    }
  };

  const handleConfirmDeleteComponent = async () => {
    if (!deleteComponentTarget || deletingComponent) return;
    setDeletingComponent(true);
    setFeedback(null);

    try {
      const { error } = await supabase
        .from("components")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", deleteComponentTarget.id);
      if (error) throw error;

      setComponentsByVehicle((prev) => ({
        ...prev,
        [deleteComponentTarget.vehicle_id]: (
          prev[deleteComponentTarget.vehicle_id] ?? []
        ).filter((item) => item.id !== deleteComponentTarget.id),
      }));
      if (editingComponent?.id === deleteComponentTarget.id) {
        setEditingComponent(null);
      }
      setDeleteComponentTarget(null);
      setFeedback({
        type: "ok",
        text: "Komponen berhasil dihapus.",
      });
    } catch {
      setFeedback({ type: "err", text: "Gagal menghapus komponen." });
    } finally {
      setDeletingComponent(false);
    }
  };

  const handleExportJson = async () => {
    setExporting(true);
    setFeedback(null);
    try {
      const [{ data: vRows }, { data: cRows }, { data: lRows }] =
        await Promise.all([
          supabase.from("vehicles").select("*"),
          supabase.from("components").select("*"),
          supabase.from("service_logs").select("*"),
        ]);

      downloadJsonBackup({
        vehicles: (vRows as Vehicle[]) ?? [],
        components: (cRows as ComponentItem[]) ?? [],
        serviceLogs: (lRows as ServiceLog[]) ?? [],
      });
      setFeedback({ type: "ok", text: "Backup JSON berhasil diunduh." });
    } catch {
      setFeedback({ type: "err", text: "Gagal membuat backup JSON." });
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="motolog-card h-44 animate-pulse" />
        <div className="motolog-card h-64 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton href="/" label="Kembali ke Beranda" />

        <button
          type="button"
          onClick={handleExportJson}
          disabled={exporting}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#f2bd16]/30 bg-[#f2bd16]/10 px-3.5 text-xs font-semibold text-[#087e68] transition hover:bg-[#f2bd16]/20 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{exporting ? "Menyiapkan..." : "Ekspor JSON"}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs ${
            feedback.type === "ok"
              ? "border-[#f2bd16]/30 bg-[#f2bd16]/10 text-[#087e68]"
              : "border-[#f87171]/30 bg-[#f87171]/10 text-[#b42318]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Form Tambah Motor (selalu siap tambah baru; berubah ke Edit saat tombol Edit motor diklik) */}
      <div id="vehicle-form" className="scroll-mt-24">
        <VehicleForm
          vehicle={editingVehicle}
          saving={savingVehicle}
          onCancel={() => setEditingVehicle(null)}
          onSave={handleSaveVehicle}
        />
      </div>

      {activeComponentVehicle && (
        <div id="component-form" className="scroll-mt-24 space-y-2">
          {vehicles.length > 1 && !editingComponent && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="text-xs font-medium text-[#62645c]">
                Target motor komponen:
              </span>
              <select
                value={activeComponentVehicle.id}
                onChange={(e) => setActiveComponentVehicleId(e.target.value)}
                className="h-9 rounded-xl border border-[#20211d] bg-[#fffef7] px-3 text-xs font-semibold text-[#181914] outline-none focus:border-[#f2bd16]"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} {v.plate ? `(${v.plate})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          <ComponentForm
            currentKm={activeComponentVehicle.current_km}
            editingItem={editingComponent}
            saving={savingComponent}
            onSave={handleSaveComponent}
            onCancelEdit={() => setEditingComponent(null)}
            onRequestDelete={setDeleteComponentTarget}
          />
        </div>
      )}

      {/* Satu wrap per motor dengan branch komponen servis di bawahnya */}
      <section className="space-y-4">
        <h2 className="px-1 text-base font-bold text-[#181914]">
          Daftar Motor & Komponen ({vehicles.length})
        </h2>

        {vehicles.length === 0 ? (
          <div className="motolog-card p-6 text-xs text-[#62645c]">
            Belum ada motor. Tambahkan menggunakan form Tambah Motor di atas.
          </div>
        ) : (
          vehicles.map((veh) => {
            const items = componentsByVehicle[veh.id] ?? [];
            const isExpanded = expandedVehicles[veh.id] ?? true;
            const statusCounts = items.reduce(
              (result, item) => {
                result[calculateReminder(item, veh.current_km).status] += 1;
                return result;
              },
              { overdue: 0, warning: 0, safe: 0, log_only: 0 }
            );
            const needsAttention = statusCounts.overdue + statusCounts.warning;
            const monitoredCount = items.length - statusCounts.log_only;
            const vehicleStatusSummary =
              needsAttention > 0
                ? `${needsAttention} perlu dicek`
                : monitoredCount > 0
                  ? `${statusCounts.safe} komponen aman`
                  : items.length > 0
                    ? "Tanpa pengingat"
                    : "Belum ada komponen";
            const vehicleStatusColor =
              needsAttention > 0
                ? "text-[#b42318]"
                : monitoredCount > 0
                  ? "text-[#087e68]"
                  : "text-[#62645c]";

            return (
              <div
                key={veh.id}
                className="motolog-card space-y-4 p-5 sm:p-6"
              >
                {/* Header motor di dalam wrap */}
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 border-b border-[#20211d]/15 pb-4">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleVehicleBranch(veh.id)}
                    className="row-start-1 flex min-w-0 items-start gap-2.5 text-left"
                  >
                    {isExpanded ? (
                      <ChevronDown aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#087e68]" />
                    ) : (
                      <ChevronRight aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#62645c]" />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold text-[#181914]">
                          {veh.name}
                        </span>
                        {veh.plate && (
                          <span className="rounded-lg border border-[#f2bd16]/25 bg-[#f2bd16]/10 px-2 py-0.5 text-[11px] font-semibold text-[#087e68]">
                            {veh.plate}
                          </span>
                        )}
                      </div>
                      <p className="motolog-mono mt-0.5 text-xs text-[#62645c]">
                        {veh.current_km.toLocaleString("id-ID")} km · {items.length} komponen
                      </p>
                      <p className={`mt-1 text-[11px] font-semibold ${vehicleStatusColor}`}>
                        {vehicleStatusSummary}
                      </p>
                    </div>
                  </button>

                  <ActionMenu
                    label={`motor ${veh.name}`}
                    onEdit={() => {
                      setEditingVehicle(veh);
                      window.scrollTo({ top: 140, behavior: "smooth" });
                    }}
                    onDelete={() => setDeleteVehicleTarget(veh)}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setActiveComponentVehicleId(veh.id);
                      setEditingComponent(null);
                      document.getElementById("component-form")?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }}
                    className="col-start-1 row-start-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#f2bd16]/30 bg-[#f2bd16]/10 px-3 py-1.5 text-xs font-semibold text-[#087e68] transition hover:bg-[#f2bd16]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087e68] focus-visible:ring-offset-2"
                  >
                    <span>+ Komponen</span>
                  </button>
                </div>

                {/* Branch komponen servis khusus motor ini */}
                {isExpanded && (
                  <div className="ml-2 border-l-2 border-[#f2bd16]/30 pl-4">
                    {items.length === 0 ? (
                      <p className="py-2 text-xs text-[#62645c]">
                        Belum ada komponen servis untuk motor ini.
                      </p>
                    ) : (
                      <ul className="divide-y divide-white/[0.06]">
                        {items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-start gap-3 py-3 first:pt-1 last:pb-1"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-[#181914]">
                                {item.name}
                              </p>
                              <p className="motolog-mono mt-0.5 text-xs text-[#62645c]">
                                {item.interval_km
                                  ? `Tiap ${item.interval_km.toLocaleString("id-ID")} km`
                                  : "Tanpa interval KM"}
                                {" · "}
                                {item.interval_days
                                  ? `Tiap ${item.interval_days} hari`
                                  : "Tanpa interval hari"}
                              </p>
                            </div>

                            <ActionMenu
                              label={`komponen ${item.name}`}
                              onEdit={() => {
                                setActiveComponentVehicleId(veh.id);
                                setEditingComponent(item);
                                window.scrollTo({
                                  top: 260,
                                  behavior: "smooth",
                                });
                              }}
                              onDelete={() => setDeleteComponentTarget(item)}
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {deleteComponentTarget && (
        <ConfirmDeleteModal
          title="Hapus Komponen?"
          itemName={deleteComponentTarget.name}
          deleting={deletingComponent}
          onCancel={() => setDeleteComponentTarget(null)}
          onConfirm={handleConfirmDeleteComponent}
        />
      )}

      {deleteVehicleTarget && (
        <ConfirmDeleteModal
          title="Hapus Motor?"
          itemName={deleteVehicleTarget.name}
          deleting={deletingVehicle}
          onCancel={() => setDeleteVehicleTarget(null)}
          onConfirm={handleConfirmDeleteVehicle}
        />
      )}
    </div>
  );
}
