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
      className="inline-flex items-center gap-2 rounded-xl border border-[#20211d] bg-[#fffef7] px-3.5 py-2 text-xs font-medium text-[#303129] transition hover:border-[#f2bd16]/40 hover:text-[#181914]"
    >
      <ArrowLeft className="h-4 w-4 text-[#087e68]" />
      <span>{label}</span>
    </Link>
  );
}