"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { downloadJsonBackup } from "@/lib/exportJson";
import { ComponentItem, ServiceLog, Vehicle } from "@/types/database";
import { BackButton } from "@/components/ui/BackButton";
import { ConfirmDeleteModal } from "@/components/ui/ConfirmDeleteModal";
import { VehicleForm } from "@/features/vehicles/VehicleForm";
import {
  ComponentForm,
  ComponentFormPayload,
} from "@/features/components-crud/ComponentForm";

export const dynamic = "force-dynamic";

export default function ManagePage() {
  const supabase = useMemo(() => createClient(), []);

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [components, setComponents] = useState<ComponentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [savingComponent, setSavingComponent] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [editingItem, setEditingItem] = useState<ComponentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ComponentItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: vehicles, error: vErr } = await supabase
        .from("vehicles")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(1);

      if (vErr) throw vErr;
      const activeVehicle = (vehicles?.[0] as Vehicle | undefined) ?? null;
      setVehicle(activeVehicle);

      if (!activeVehicle) {
        setComponents([]);
        return;
      }

      const { data: compRows, error: cErr } = await supabase
        .from("components")
        .select("*")
        .eq("vehicle_id", activeVehicle.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (cErr) throw cErr;
      setComponents((compRows as ComponentItem[]) ?? []);
    } catch {
      setFeedback({ type: "err", text: "Gagal memuat data. Cek koneksimu." });
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveVehicle = async (payload: {
    name: string;
    plate: string | null;
    current_km: number;
  }) => {
    setSavingVehicle(true);
    setFeedback(null);
    try {
      if (vehicle) {
        const { data, error } = await supabase
          .from("vehicles")
          .update(payload)
          .eq("id", vehicle.id)
          .select("*")
          .single();
        if (error) throw error;
        setVehicle(data as Vehicle);
        setFeedback({ type: "ok", text: "Data kendaraan berhasil diperbarui." });
      } else {
        const { data, error } = await supabase
          .from("vehicles")
          .insert(payload)
          .select("*")
          .single();
        if (error) throw error;
        setVehicle(data as Vehicle);
        setFeedback({ type: "ok", text: "Kendaraan berhasil ditambahkan." });
      }
    } catch {
      setFeedback({ type: "err", text: "Gagal menyimpan data kendaraan." });
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleSaveComponent = async (payload: ComponentFormPayload) => {
    if (!vehicle) return;
    setSavingComponent(true);
    setFeedback(null);

    try {
      if (editingItem) {
        const { data, error } = await supabase
          .from("components")
          .update(payload)
          .eq("id", editingItem.id)
          .select("*")
          .single();
        if (error) throw error;

        setComponents((prev) =>
          prev.map((item) =>
            item.id === editingItem.id ? (data as ComponentItem) : item
          )
        );
        setEditingItem(null);
        setFeedback({ type: "ok", text: "Komponen berhasil diperbarui." });
      } else {
        const { data, error } = await supabase
          .from("components")
          .insert({
            ...payload,
            vehicle_id: vehicle.id,
          })
          .select("*")
          .single();
        if (error) throw error;

        setComponents((prev) => [data as ComponentItem, ...prev]);
        setFeedback({ type: "ok", text: "Komponen baru berhasil ditambahkan." });
      }
    } catch {
      setFeedback({ type: "err", text: "Gagal menyimpan komponen." });
    } finally {
      setSavingComponent(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback(null);

    try {
      // Soft delete: isi deleted_at agar service_logs tetap tersimpan
      const { error } = await supabase
        .from("components")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", deleteTarget.id);
      if (error) throw error;

      setComponents((prev) =>
        prev.filter((item) => item.id !== deleteTarget.id)
      );
      if (editingItem?.id === deleteTarget.id) setEditingItem(null);
      setDeleteTarget(null);
      setFeedback({
        type: "ok",
        text: "Komponen berhasil dihapus (soft delete).",
      });
    } catch {
      setFeedback({ type: "err", text: "Gagal menghapus komponen." });
    } finally {
      setDeleting(false);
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
        <BackButton href="/" label="Kembali ke Home" />

        <button
          type="button"
          onClick={handleExportJson}
          disabled={exporting}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#34d399]/30 bg-[#34d399]/10 px-3.5 text-xs font-semibold text-[#34d399] transition hover:bg-[#34d399]/20 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{exporting ? "Menyiapkan..." : "Export JSON"}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs ${
            feedback.type === "ok"
              ? "border-[#34d399]/30 bg-[#34d399]/10 text-[#6ee7b7]"
              : "border-[#f87171]/30 bg-[#f87171]/10 text-[#fca5a5]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <VehicleForm
        vehicle={vehicle}
        saving={savingVehicle}
        onSave={handleSaveVehicle}
      />

      {vehicle && (
        <>
          <ComponentForm
            currentKm={vehicle.current_km}
            editingItem={editingItem}
            saving={savingComponent}
            onSave={handleSaveComponent}
            onCancelEdit={() => setEditingItem(null)}
            onRequestDelete={setDeleteTarget}
          />

          <section className="motolog-card p-5 sm:p-6">
            <h2 className="text-base font-bold text-white">
              Daftar Komponen Aktif ({components.length})
            </h2>

            {components.length === 0 ? (
              <p className="mt-3 text-xs text-[#86a89b]">
                Belum ada komponen. Tambahkan menggunakan form di atas.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-white/[0.08]">
                {components.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.name}
                      </p>
                      <p className="motolog-mono mt-0.5 text-xs text-[#86a89b]">
                        {item.interval_km
                          ? `Tiap ${item.interval_km.toLocaleString("id-ID")} km`
                          : "Tanpa interval KM"}
                        {" · "}
                        {item.interval_days
                          ? `Tiap ${item.interval_days} hari`
                          : "Tanpa interval hari"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item);
                          window.scrollTo({ top: 180, behavior: "smooth" });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b1512] px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#34d399]/50 hover:text-[#34d399]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#f87171]/25 bg-[#f87171]/10 px-3 py-1.5 text-xs font-medium text-[#fca5a5] transition hover:bg-[#f87171]/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          title="Hapus Komponen?"
          itemName={deleteTarget.name}
          deleting={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}