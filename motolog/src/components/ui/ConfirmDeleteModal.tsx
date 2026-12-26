"use client";

import { AlertTriangle, X } from "lucide-react";

interface ConfirmDeleteModalProps {
  title: string;
  itemName: string;
  description?: string;
  deleting?: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
}

export function ConfirmDeleteModal({
  title,
  itemName,
  description = "Komponen akan disembunyikan dari dashboard, namun riwayat servis sebelumnya tetap tersimpan aman.",
  deleting = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl border border-red-500/30 bg-[#fffef7] p-5 sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-[#b42318]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#181914]">{title}</h2>
              <p className="text-xs font-medium text-[#b42318]">{itemName}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-[#62645c] transition hover:bg-[#e8e5d7] hover:text-[#181914]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#62645c]">{description}</p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="h-11 rounded-xl border border-[#20211d] bg-[#fffef7] text-xs font-semibold text-[#303129] transition hover:bg-[#e8e5d7] disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            aria-busy={deleting}
            className="relative h-11 overflow-hidden rounded-xl bg-red-500 text-xs font-bold text-[#181914] transition hover:bg-red-600 disabled:cursor-wait disabled:opacity-80"
          >
            {deleting && (
              <span
                aria-hidden="true"
                className="motolog-delete-progress absolute inset-y-0 left-0 w-full bg-red-300/45 motion-reduce:animate-none"
              />
            )}
            <span className="relative">{deleting ? "Menghapus..." : "Ya, Hapus"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
