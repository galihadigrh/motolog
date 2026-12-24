"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PageContainer } from "./PageContainer";
import { LogoutButton } from "@/features/auth/LogoutButton";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/manage", label: "Kendaraan & Servis" },
  { href: "/about", label: "About MotoLog" },
];

function DesktopNavbarContent() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 hidden border-b border-emerald-500/15 bg-[#050505]/85 backdrop-blur-md md:block">
      <PageContainer className="flex h-16 items-center justify-between">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-white transition hover:text-[#00ff88]"
        >
          Moto<span className="text-[#00ff88]">Log</span>
        </Link>

        <nav className="flex items-center gap-6">
          {navItems.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-sm font-medium transition ${
                  isActive ? "text-[#00ff88]" : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#00ff88] shadow-[0_0_8px_#00ff88]" />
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