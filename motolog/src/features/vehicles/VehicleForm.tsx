"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Vehicle } from "@/types/database";

interface VehicleFormProps {
  vehicle: Vehicle | null;
  saving: boolean;
  onSave: (payload: {
    name: string;
    plate: string | null;
    current_km: number;
  }) => Promise<void>;
}

export function VehicleForm({ vehicle, saving, onSave }: VehicleFormProps) {
  const [name, setName] = useState(vehicle?.name ?? "");
  const [plate, setPlate] = useState(vehicle?.plate ?? "");
  const [currentKm, setCurrentKm] = useState(String(vehicle?.current_km ?? 0));

  useEffect(() => {
    setName(vehicle?.name ?? "");
    setPlate(vehicle?.plate ?? "");
    setCurrentKm(String(vehicle?.current_km ?? 0));
  }, [vehicle]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onSave({
      name: name.trim(),
      plate: plate.trim() || null,
      current_km: Math.max(0, Number(currentKm) || 0),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="motolog-card space-y-4 p-5 sm:p-6">
      <div>
        <h2 className="text-base font-bold text-white">
          {vehicle ? "Data Kendaraan" : "Tambah Kendaraan Baru"}
        </h2>
        <p className="mt-0.5 text-xs text-zinc-400">
          Atur nama motor, plat nomor, dan total jarak tempuh saat ini.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Nama Kendaraan *
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Yamaha Vixion"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 w-full rounded-xl border border-zinc-800 bg-[#050a08] px-3.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-[#00ff88]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Plat Nomor (opsional)
          </label>
          <input
            type="text"
            placeholder="AG 1234 XY"
            value={plate}
            onChange={(e) => setPlate(e.target.value.toUpperCase())}
            className="h-11 w-full rounded-xl border border-zinc-800 bg-[#050a08] px-3.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-[#00ff88]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-[220px]">
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            KM Saat Ini (Est. KM)
          </label>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            required
            value={currentKm}
            onChange={(e) => setCurrentKm(e.target.value)}
            className="motolog-mono h-11 w-full rounded-xl border border-zinc-800 bg-[#050a08] px-3.5 text-sm text-white outline-none focus:border-[#00ff88]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="motolog-glow inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#00ff88] px-5 text-sm font-bold text-[#050505] transition hover:bg-[#10b981] disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Menyimpan..." : vehicle ? "Simpan Kendaraan" : "Buat Kendaraan"}</span>
        </button>
      </div>
    </form>
  );
}