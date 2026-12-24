"use client";

import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

interface UpdateKmModalProps {
  currentKm: number;
  maxLastServiceKm: number;
  saving: boolean;
  onClose: () => void;
  onSave: (newTotalKm: number) => Promise<void>;
}

const PRESET_DISTANCES = [5, 15, 25, 50];

export function UpdateKmModal({
  currentKm,
  maxLastServiceKm,
  saving,
  onClose,
  onSave,
}: UpdateKmModalProps) {
  const [mode, setMode] = useState<"add" | "set">("add");
  const [delta, setDelta] = useState<string>("");
  const [absoluteKm, setAbsoluteKm] = useState<string>(String(currentKm));

  const parsedDelta = Math.max(0, Number(delta) || 0);
  const parsedAbsolute = Math.max(0, Number(absoluteKm) || 0);
  const nextTotalKm = mode === "add" ? currentKm + parsedDelta : parsedAbsolute;

  const isLowerThanCurrent = mode === "set" && parsedAbsolute < currentKm;
  const isLowerThanLastService =
    mode === "set" && parsedAbsolute < maxLastServiceKm;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "add" && parsedDelta <= 0) return;
    await onSave(nextTotalKm);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="motolog-morph-in w-full max-w-md rounded-t-3xl border border-white/10 bg-[#111e1a] p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Update Jarak Tempuh</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-full p-1.5 text-[#86a89b] transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.08] bg-[#0b1512] p-1">
          <button
            type="button"
            onClick={() => setMode("add")}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              mode === "add"
                ? "bg-[#34d399] text-[#0b1512]"
                : "text-[#86a89b] hover:text-white"
            }`}
          >
            + Tambah Jarak
          </button>
          <button
            type="button"
            onClick={() => setMode("set")}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              mode === "set"
                ? "bg-[#34d399] text-[#0b1512]"
                : "text-[#86a89b] hover:text-white"
            }`}
          >
            Set Total KM
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "add" ? (
            <>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_DISTANCES.map((km) => (
                  <button
                    key={km}
                    type="button"
                    onClick={() => setDelta(String((Number(delta) || 0) + km))}
                    className="motolog-mono rounded-2xl border border-white/[0.08] bg-[#0b1512] py-2.5 text-xs font-semibold text-[#6ee7b7] transition hover:border-[#34d399]/50 hover:bg-[#34d399]/10"
                  >
                    +{km} km
                  </button>
                ))}
              </div>

              <div>
                <label
                  htmlFor="delta-km"
                  className="mb-1.5 block text-xs font-medium text-[#86a89b]"
                >
                  Jarak perjalanan (KM dari Maps)
                </label>
                <input
                  id="delta-km"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  placeholder="0"
                  value={delta}
                  onChange={(e) => setDelta(e.target.value)}
                  className="motolog-mono h-14 w-full rounded-2xl border border-white/10 bg-[#0b1512] px-4 text-center text-2xl font-bold text-white outline-none transition focus:border-[#34d399]"
                />
              </div>

              <p className="text-center text-xs text-[#86a89b]">
                Total baru:{" "}
                <span className="motolog-mono font-semibold text-white">
                  {currentKm.toLocaleString("id-ID")} →{" "}
                  <span className="text-[#34d399]">
                    {nextTotalKm.toLocaleString("id-ID")} KM
                  </span>
                </span>
              </p>
            </>
          ) : (
            <>
              <div>
                <label
                  htmlFor="total-km"
                  className="mb-1.5 block text-xs font-medium text-[#86a89b]"
                >
                  Angka Total Odometer (KM)
                </label>
                <input
                  id="total-km"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={absoluteKm}
                  onChange={(e) => setAbsoluteKm(e.target.value)}
                  className="motolog-mono h-14 w-full rounded-2xl border border-white/10 bg-[#0b1512] px-4 text-center text-2xl font-bold text-white outline-none transition focus:border-[#34d399]"
                />
              </div>

              {(isLowerThanCurrent || isLowerThanLastService) && (
                <div className="flex items-start gap-2 rounded-2xl border border-[#fbbf24]/30 bg-[#fbbf24]/10 p-3 text-xs text-[#fde68a]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#fbbf24]" />
                  <span>
                    {isLowerThanLastService
                      ? `Angka lebih kecil dari KM servis terakhir komponen (${maxLastServiceKm.toLocaleString("id-ID")} km). Pastikan bukan salah ketik.`
                      : "Angka lebih kecil dari total KM saat ini. Lanjutkan jika memang ingin mengoreksi."}
                  </span>
                </div>
              )}
            </>
          )}

          <button
            type="submit"
            disabled={saving || (mode === "add" && parsedDelta <= 0)}
            className="motolog-glow h-12 w-full rounded-2xl bg-[#34d399] text-sm font-bold text-[#0b1512] transition hover:bg-[#10b981] disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </form>
      </div>
    </div>
  );
}