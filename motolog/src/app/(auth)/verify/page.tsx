"use client";

import Link from "next/link";
import { CheckCircle2, ArrowRight, Bike } from "lucide-react";

export default function VerifyEmailPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="motolog-card w-full max-w-md p-8 text-center">
        {/* Badge Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#f2bd16]/30 bg-[#f2bd16]/10 text-[#087e68] shadow-[0_0_24px_rgba(8,126,104,0.12)]">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        {/* Brand */}
        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-[#087e68]">
          Verifikasi Berhasil
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#181914]">
          Selamat Datang di Moto<span className="text-[#087e68]">Log</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#62645c]">
          Email kamu sudah terkonfirmasi. Sekarang kamu bisa login dan mulai
          mencatat jadwal ganti oli serta servis motormu.
        </p>

        {/* Info kecil */}
        <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-[#20211d]/15 bg-[#fffef7] px-4 py-3 text-xs text-[#62645c]">
          <Bike className="h-4 w-4 text-[#087e68]" />
          <span>Garasi digital siap digunakan</span>
        </div>

        {/* Tombol ke Login */}
        <Link
          href="/login"
          className="motolog-glow mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#f2bd16] text-sm font-bold text-[#181914] transition hover:bg-[#ffcf2e]"
        >
          <span>Masuk ke MotoLog</span>
          <ArrowRight className="h-4 w-4 stroke-[2.5]" />
        </Link>
      </div>
    </main>
  );
}
