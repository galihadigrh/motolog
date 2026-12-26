"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  href?: string;
  label?: string;
}

export function BackButton({ href = "/", label = "Kembali ke Beranda" }: BackButtonProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-[#0b1210] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-[#64dff0]/40 hover:text-white"
    >
      <ArrowLeft className="h-4 w-4 text-[#64dff0]" />
      <span>{label}</span>
    </Link>
  );
}