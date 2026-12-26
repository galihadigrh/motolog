"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PageContainer } from "./PageContainer";
import { LogoutButton } from "@/features/auth/LogoutButton";

const navItems = [
  { href: "/", label: "Beranda" },
  { href: "/manage", label: "Kendaraan & Servis" },
  { href: "/about", label: "Tentang MotoLog" },
];

function DesktopNavbarContent() {
  const pathname = usePathname();

  return (
    <header className="fixed inset-x-0 top-0 z-40 hidden px-6 pt-4 md:block lg:px-10">
      <PageContainer className="glass-nav flex h-[68px] items-center justify-between rounded-2xl px-5 lg:px-7">
        <Link
          href="/"
          className="text-xl font-semibold tracking-tight text-[#181914] transition hover:text-[#087e68]"
        >
          Moto<span className="text-[#087e68]">Log</span>
        </Link>

        <nav aria-label="Navigasi utama" className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  isActive ? "bg-[#087e68]/10 text-[#087e68]" : "text-[#62645c] hover:bg-[#fffef7] hover:text-[#181914]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <span className="mx-3 h-6 w-px bg-white/10" />
          <LogoutButton />
        </nav>
      </PageContainer>
    </header>
  );
}

export function DesktopNavbar() {
  return (
    <Suspense fallback={null}>
      <DesktopNavbarContent />
    </Suspense>
  );
}
