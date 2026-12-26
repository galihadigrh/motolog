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
      <PageContainer className="glass-nav flex h-[68px] items-center justify-between rounded-full px-5 lg:px-7">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-white transition hover:text-[#64dff0]"
        >
          Moto<span className="text-[#64dff0]">Log</span>
        </Link>

        <nav className="flex items-center gap-6">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-sm font-medium transition ${
                  isActive ? "text-[#64dff0]" : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#64dff0]" />
                )}
              </Link>
            );
          })}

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
