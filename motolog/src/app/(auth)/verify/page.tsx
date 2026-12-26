"use client";

import Link from "next/link";
import { CheckCircle2, ArrowRight, Bike } from "lucide-react";

export default function VerifyEmailPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="motolog-card w-full max-w-md p-8 text-center">
        {/* Badge Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#34d399]/30 bg-[#34d399]/10 text-[#34d399] shadow-[0_0_24px_rgba(52,211,153,0.18)]">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        {/* Brand */}
        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-[#34d399]">
          Verifikasi Berhasil
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
          Selamat Datang di Moto<span className="text-[#34d399]">Log</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#86a89b]">
          Email kamu sudah terkonfirmasi. Sekarang kamu bisa login dan mulai
          mencatat jadwal ganti oli serta servis motormu.
        </p>

        {/* Info kecil */}
        <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#050a08] px-4 py-3 text-xs text-[#86a89b]">
          <Bike className="h-4 w-4 text-[#34d399]" />
          <span>Garasi digital siap digunakan</span>
        </div>

        {/* Tombol ke Login */}
        <Link
          href="/login"
          className="motolog-glow mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#34d399] text-sm font-bold text-[#0b1512] transition hover:bg-[#10b981]"
        >
          <span>Masuk ke MotoLog</span>
          <ArrowRight className="h-4 w-4 stroke-[2.5]" />
        </Link>
      </div>
    </main>
  );
}