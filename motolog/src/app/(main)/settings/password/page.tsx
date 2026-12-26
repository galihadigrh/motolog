"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ChangePasswordPage() {
  const supabase = createClient();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function updatePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi password belum sama.");
      return;
    }
    setSaving(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (updateError) {
      setError("Password belum berhasil diganti. Pastikan kamu membuka link terbaru dari email.");
      return;
    }
    setSuccess(true);
  }

  return (
    <main className="mx-auto flex min-h-[65dvh] max-w-lg items-center">
      <section className="motolog-card w-full space-y-5 p-5 sm:p-7">
        <Link href="/settings" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#62645c] hover:text-[#087e68]"><ArrowLeft size={17} /> Pengaturan</Link>
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-[#f2bd16]/20 text-[#806000]"><KeyRound size={20} /></span>
          <div><h1 className="text-xl font-semibold text-[#181914]">Buat password baru</h1><p className="text-sm text-[#62645c]">Link email sudah memverifikasi permintaanmu.</p></div>
        </div>
        {success && <p role="status" className="rounded-xl bg-[#087e68]/10 px-3.5 py-3 text-sm text-[#086b59]">Password berhasil diganti.</p>}
        {error && <p role="alert" className="rounded-xl bg-[#b42318]/10 px-3.5 py-3 text-sm text-[#9f2118]">{error}</p>}
        <form onSubmit={updatePassword} className="space-y-4">
          <div><label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-[#36382f]">Password baru</label><input id="new-password" type="password" autoComplete="new-password" minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} className="min-h-12 w-full rounded-xl border border-[#20211d]/15 bg-[#fffef7] px-3.5 text-sm text-[#181914] outline-none focus:border-[#087e68] focus:ring-4 focus:ring-[#087e68]/10" /></div>
          <div><label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium text-[#36382f]">Ulangi password baru</label><input id="confirm-password" type="password" autoComplete="new-password" minLength={6} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="min-h-12 w-full rounded-xl border border-[#20211d]/15 bg-[#fffef7] px-3.5 text-sm text-[#181914] outline-none focus:border-[#087e68] focus:ring-4 focus:ring-[#087e68]/10" /></div>
          <button type="submit" disabled={saving} className="min-h-12 w-full rounded-xl bg-[#087e68] px-5 text-sm font-semibold text-white transition hover:bg-[#066b59] disabled:opacity-50">{saving ? "Menyimpan..." : "Simpan password baru"}</button>
        </form>
      </section>
    </main>
  );
}
