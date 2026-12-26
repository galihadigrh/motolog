"use client";

import { useEffect, useState } from "react";
import { Plus, Save, X } from "lucide-react";
import { Vehicle } from "@/types/database";

interface VehicleFormProps {
  vehicle?: Vehicle | null;
  saving: boolean;
  onCancel?: () => void;
  onSave: (payload: {
    name: string;
    plate: string | null;
    current_km: number;
  }) => Promise<void>;
}

export function VehicleForm({
  vehicle = null,
  saving,
  onCancel,
  onSave,
}: VehicleFormProps) {
  const [name, setName] = useState(vehicle?.name ?? "");
  const [plate, setPlate] = useState(vehicle?.plate ?? "");
  const [currentKm, setCurrentKm] = useState(String(vehicle?.current_km ?? 0));

  useEffect(() => {
    setName(vehicle?.name ?? "");
    setPlate(vehicle?.plate ?? "");
    setCurrentKm(String(vehicle?.current_km ?? 0));
  }, [vehicle]);

  const isEditing = Boolean(vehicle);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onSave({
      name: name.trim(),
      plate: plate.trim() || null,
      current_km: Math.max(0, Number(currentKm) || 0),
    });

    if (!isEditing) {
      setName("");
      setPlate("");
      setCurrentKm("0");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="motolog-card space-y-4 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#181914]">
            {isEditing ? `Edit Motor: ${vehicle?.name}` : "Tambah Motor"}
          </h2>
          <p className="mt-0.5 text-xs text-[#62645c]">
            {isEditing
              ? "Perbarui nama, plat nomor, atau odometer motor yang dipilih."
              : "Tambahkan motor baru ke daftar garasimu."}
          </p>
        </div>

        {isEditing && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#20211d]/15 bg-[#fffef7] px-2.5 text-xs font-medium text-[#303129] transition hover:border-white/25 hover:text-[#181914]"
          >
            <X className="h-3.5 w-3.5" />
            <span>Batal</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-[#303129]">
            Nama Kendaraan *
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Yamaha Vixion 2019"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#20211d] bg-[#fffef7] px-3.5 text-sm text-[#181914] placeholder-zinc-600 outline-none focus:border-[#f2bd16]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#303129]">
            Plat Nomor (opsional)
          </label>
          <input
            type="text"
            placeholder="AG 2581 EAI"
            value={plate}
            onChange={(e) => setPlate(e.target.value.toUpperCase())}
            className="h-11 w-full rounded-xl border border-[#20211d] bg-[#fffef7] px-3.5 text-sm text-[#181914] placeholder-zinc-600 outline-none focus:border-[#f2bd16]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-[220px]">
          <label className="mb-1.5 block text-xs font-medium text-[#303129]">
            KM Saat Ini (Est. KM)
          </label>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            required
            value={currentKm}
            onChange={(e) => setCurrentKm(e.target.value)}
            className="motolog-mono h-11 w-full rounded-xl border border-[#20211d] bg-[#fffef7] px-3.5 text-sm text-[#181914] outline-none focus:border-[#f2bd16]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="motolog-glow inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#f2bd16] px-5 text-sm font-bold text-[#181914] transition hover:bg-[#ffcf2e] disabled:opacity-50"
        >
          {isEditing ? (
            <Save className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4 stroke-[2.5]" />
          )}
          <span>
            {saving
              ? "Menyimpan..."
              : isEditing
                ? "Simpan Perubahan"
                : "Tambah Motor"}
          </span>
        </button>
      </div>
    </form>
  );
}