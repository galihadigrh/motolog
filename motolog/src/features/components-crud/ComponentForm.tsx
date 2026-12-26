"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Trash2, X } from "lucide-react";
import { ComponentItem } from "@/types/database";
import { getTodayWIB } from "@/lib/reminders";

export interface ComponentFormPayload {
  name: string;
  interval_km: number | null;
  interval_days: number | null;
  last_service_km: number | null;
  last_service_date: string | null;
  note: string | null;
}

interface ComponentFormProps {
  currentKm: number;
  editingItem: ComponentItem | null;
  saving: boolean;
  onSave: (payload: ComponentFormPayload) => Promise<void>;
  onCancelEdit: () => void;
  onRequestDelete?: (item: ComponentItem) => void;
}

export function ComponentForm({
  currentKm,
  editingItem,
  saving,
  onSave,
  onCancelEdit,
  onRequestDelete,
}: ComponentFormProps) {
  const [name, setName] = useState("");
  const [intervalKm, setIntervalKm] = useState("");
  const [intervalDays, setIntervalDays] = useState("");
  const [lastServiceKm, setLastServiceKm] = useState(String(currentKm));
  const [lastServiceDate, setLastServiceDate] = useState(getTodayWIB());
  const [note, setNote] = useState("");

  useEffect(() => {
    if (editingItem) {
      setName(editingItem.name);
      setIntervalKm(editingItem.interval_km ? String(editingItem.interval_km) : "");
      setIntervalDays(editingItem.interval_days ? String(editingItem.interval_days) : "");
      setLastServiceKm(
        editingItem.last_service_km !== null ? String(editingItem.last_service_km) : ""
      );
      setLastServiceDate(editingItem.last_service_date ?? getTodayWIB());
      setNote(editingItem.note ?? "");
    } else {
      setName("");
      setIntervalKm("");
      setIntervalDays("");
      setLastServiceKm(String(currentKm));
      setLastServiceDate(getTodayWIB());
      setNote("");
    }
  }, [editingItem, currentKm]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await onSave({
      name: name.trim(),
      interval_km: intervalKm.trim() ? Math.max(1, Number(intervalKm)) : null,
      interval_days: intervalDays.trim() ? Math.max(1, Number(intervalDays)) : null,
      last_service_km: lastServiceKm.trim() ? Math.max(0, Number(lastServiceKm)) : null,
      last_service_date: lastServiceDate.trim() || null,
      note: note.trim() || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="motolog-card space-y-4 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">
            {editingItem ? "Edit Komponen" : "Tambah Komponen Manual"}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Kosongkan interval KM & hari jika hanya ingin mencatat riwayat log.
          </p>
        </div>

        {editingItem && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
          >
            <X className="h-3.5 w-3.5" />
            <span>Batal Edit</span>
          </button>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-300">
          Nama Komponen *
        </label>
        <input
          type="text"
          required
          placeholder="Contoh: Oli Mesin, Filter Oli, Rantai"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-11 w-full rounded-xl border border-zinc-800 bg-[#091423] px-3.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-[#64dff0]"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Interval KM (opsional)
          </label>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            placeholder="Misal: 2000"
            value={intervalKm}
            onChange={(e) => setIntervalKm(e.target.value)}
            className="motolog-mono h-11 w-full rounded-xl border border-zinc-800 bg-[#091423] px-3.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-[#64dff0]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Interval Hari (opsional)
          </label>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            placeholder="Misal: 60"
            value={intervalDays}
            onChange={(e) => setIntervalDays(e.target.value)}
            className="motolog-mono h-11 w-full rounded-xl border border-zinc-800 bg-[#091423] px-3.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-[#64dff0]"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            KM Terakhir Servis
          </label>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={lastServiceKm}
            onChange={(e) => setLastServiceKm(e.target.value)}
            className="motolog-mono h-11 w-full rounded-xl border border-zinc-800 bg-[#091423] px-3.5 text-sm text-white outline-none focus:border-[#64dff0]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Tanggal Terakhir Servis
          </label>
          <input
            type="date"
            value={lastServiceDate}
            onChange={(e) => setLastServiceDate(e.target.value)}
            className="h-11 w-full rounded-xl border border-zinc-800 bg-[#091423] px-3.5 text-sm text-white outline-none focus:border-[#64dff0]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-zinc-300">
          Catatan (opsional)
        </label>
        <textarea
          rows={2}
          placeholder="Merk, harga, atau nama bengkel"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full rounded-xl border border-zinc-800 bg-[#091423] p-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-[#64dff0]"
        />
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={saving}
          className="motolog-glow inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#64dff0] px-5 text-sm font-bold text-[#091423] transition hover:bg-[#48c6de] disabled:opacity-50"
        >
          {editingItem ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4 stroke-[2.5]" />}
          <span>
            {saving
              ? "Menyimpan..."
              : editingItem
              ? "Simpan Perubahan"
              : "Tambah Komponen"}
          </span>
        </button>

        {editingItem && onRequestDelete && (
          <button
            type="button"
            onClick={() => onRequestDelete(editingItem)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
          >
            <Trash2 className="h-4 w-4" />
            <span>Hapus Komponen</span>
          </button>
        )}
      </div>
    </form>
  );
}