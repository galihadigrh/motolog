"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Info, KeyRound, Mail, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const supabase = useMemo(() => createClient(), []);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [savedUsername, setSavedUsername] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      const preferredName =
        user?.user_metadata?.display_name ||
        user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        user?.email?.split("@")[0] ||
        "";
      setEmail(user?.email ?? "");
      setUsername(preferredName);
      setSavedUsername(preferredName);
      setLoading(false);
    }
    void loadProfile();
    return () => { active = false; };
  }, [supabase]);

  async function saveUsername(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = username.trim();
    if (!cleanName) {
      setError("Nama pengguna tidak boleh kosong.");
      return;
    }
    setSaving(true);
    setMessage("");
    setError("");
    const { error: updateError } = await supabase.auth.updateUser({
      data: { display_name: cleanName },
    });
    if (updateError) {
      setError("Nama belum tersimpan. Coba lagi saat koneksi stabil.");
    } else {
      setUsername(cleanName);
      setSavedUsername(cleanName);
      setMessage("Nama pengguna berhasil diperbarui.");
    }
    setSaving(false);
  }

  async function sendPasswordLink() {
    if (!email) return;
    setSendingReset(true);
    setMessage("");
    setError("");
    const redirectTo = new URL("/auth/callback", window.location.origin);
    redirectTo.searchParams.set("next", "/settings/password");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectTo.toString(),
    });
    if (resetError) {
      setError("Email verifikasi belum terkirim. Coba lagi sebentar.");
    } else {
      setMessage("Link ganti password sudah dikirim. Buka emailmu untuk melanjutkan.");
    }
    setSendingReset(false);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#087e68]">Akun MotoLog</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#181914]">Pengaturan</h1>
        <p className="mt-2 text-sm text-[#62645c]">Atur nama sapaan dan keamanan akunmu.</p>
      </header>

      {message && <p role="status" className="rounded-2xl border border-[#087e68]/20 bg-[#087e68]/10 px-4 py-3 text-sm text-[#086b59]">{message}</p>}
      {error && <p role="alert" className="rounded-2xl border border-[#b42318]/20 bg-[#b42318]/10 px-4 py-3 text-sm text-[#9f2118]">{error}</p>}

      <section className="motolog-card space-y-5 p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-[#087e68]/10 text-[#087e68]"><UserRound size={20} /></span>
          <div><h2 className="text-lg font-semibold text-[#181914]">Profil</h2><p className="text-sm text-[#62645c]">Nama ini dipakai untuk menyapamu di Beranda.</p></div>
        </div>

        <div>
          <label htmlFor="account-email" className="mb-1.5 block text-sm font-medium text-[#36382f]">Email akun</label>
          <div className="flex min-h-12 items-center gap-3 rounded-xl border border-[#20211d]/15 bg-[#f1eed8]/65 px-3.5 text-sm text-[#62645c]">
            <Mail size={17} className="shrink-0 text-[#087e68]" />
            <span id="account-email" className="break-all">{loading ? "Memuat email..." : email || "Email tidak tersedia"}</span>
          </div>
        </div>

        <form onSubmit={saveUsername}>
          <label htmlFor="account-username" className="mb-1.5 block text-sm font-medium text-[#36382f]">Nama pengguna</label>
          <input id="account-username" name="username" autoComplete="nickname" maxLength={40} required value={username} onChange={(event) => setUsername(event.target.value)} disabled={loading || saving} className="min-h-12 w-full rounded-xl border border-[#20211d]/15 bg-[#fffef7] px-3.5 text-sm text-[#181914] outline-none focus:border-[#087e68] focus:ring-4 focus:ring-[#087e68]/10 disabled:opacity-60" placeholder="Contoh: matcha_a" />
          <button type="submit" disabled={loading || saving || !username.trim() || username.trim() === savedUsername} className="mt-3 min-h-11 rounded-xl bg-[#087e68] px-5 text-sm font-semibold text-white transition hover:bg-[#066b59] disabled:cursor-not-allowed disabled:opacity-50">{saving ? "Menyimpan..." : "Simpan nama"}</button>
        </form>
      </section>

      <section className="motolog-card space-y-4 p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-[#f2bd16]/20 text-[#806000]"><KeyRound size={20} /></span>
          <div><h2 className="text-lg font-semibold text-[#181914]">Keamanan</h2><p className="text-sm text-[#62645c]">Ganti password lewat link verifikasi email.</p></div>
        </div>
        <button type="button" onClick={sendPasswordLink} disabled={loading || sendingReset || !email} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#20211d]/15 bg-[#fffef7] px-4 text-sm font-semibold text-[#181914] transition hover:border-[#087e68]/40 disabled:opacity-50">{sendingReset ? "Mengirim link..." : "Kirim link ganti password"}<ArrowRight size={16} /></button>
      </section>

      <Link href="/about" className="motolog-card flex min-h-16 items-center justify-between gap-4 p-4 text-[#181914] transition hover:border-[#087e68]/35 sm:p-5">
        <span className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#087e68]/10 text-[#087e68]"><Info size={19} /></span><span><span className="block text-sm font-semibold">Tentang MotoLog</span><span className="mt-0.5 block text-xs text-[#62645c]">Info aplikasi dan cara kerjanya</span></span></span>
        <ArrowRight size={18} className="shrink-0 text-[#087e68]" />
      </Link>

      <footer className="pb-2 text-center text-xs text-[#77796f]">MotoLog v2.0.0</footer>
    </div>
  );
}
