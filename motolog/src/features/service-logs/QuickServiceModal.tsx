"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { ComponentItem } from "@/types/database";
import { getTodayWIB } from "@/lib/reminders";
import { DatePillPicker } from "@/components/ui/DatePillPicker";

interface QuickServiceModalProps {
  component: ComponentItem;
  currentKm: number;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: {
    kmAtService: number;
    date: string;
    cost: number | null;
    note: string | null;
  }) => Promise<void>;
}

export function QuickServiceModal({
  component,
  currentKm,
  saving,
  onClose,
  onSave,
}: QuickServiceModalProps) {
  const [kmAtService, setKmAtService] = useState(String(currentKm));
  const [date, setDate] = useState(getTodayWIB());
  const [cost, setCost] = useState("");
  const [note, setNote] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      kmAtService: Math.max(0, Number(kmAtService) || 0),
      date,
      cost: cost.trim() ? Math.max(0, Number(cost)) : null,
      note: note.trim() || null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="motolog-morph-in w-full max-w-md rounded-t-3xl border border-[#20211d]/15 bg-[#fffef7] p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#181914]">Catat servis</h2>
            <p className="text-xs font-medium text-[#087e68]">{component.name} · {currentKm.toLocaleString("id-ID")} km saat ini</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-full p-1.5 text-[#62645c] transition hover:bg-white/10 hover:text-[#181914]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <DatePillPicker
            label="Tanggal Servis"
            value={date}
            onChange={setDate}
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#62645c]">
                KM Saat Servis
              </label>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                required
                value={kmAtService}
                onChange={(e) => setKmAtService(e.target.value)}
                className="motolog-mono h-11 w-full rounded-xl border border-[#20211d]/15 bg-[#f1eed8] px-3 text-sm text-[#181914] outline-none focus:border-[#f2bd16]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#62645c]">
                Biaya Rp (opsional)
              </label>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="65000"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="motolog-mono h-11 w-full rounded-xl border border-[#20211d]/15 bg-[#f1eed8] px-3 text-sm text-[#181914] placeholder-[#85867e] outline-none focus:border-[#f2bd16]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#62645c]">
              Catatan (opsional)
            </label>
            <textarea
              rows={2}
              placeholder="Merk, bengkel, atau catatan kondisi"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-[#20211d]/15 bg-[#f1eed8] p-3 text-sm text-[#181914] placeholder-[#85867e] outline-none focus:border-[#f2bd16]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="motolog-glow h-12 w-full rounded-2xl bg-[#f2bd16] text-sm font-bold text-[#181914] transition hover:bg-[#ffcf2e] disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan servis"}
          </button>
        </form>
      </div>
    </div>
  );
}
