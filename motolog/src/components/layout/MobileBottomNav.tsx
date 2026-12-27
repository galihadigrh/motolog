"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Wrench, Plus, Settings2 } from "lucide-react";

const navItems = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/manage", label: "Kelola", icon: Wrench },
  {
    href: "/manage#vehicle-form",
    label: "Tambah motor",
    icon: Plus,
    action: true,
  },
  { href: "/settings", label: "Pengaturan", icon: Settings2 },
];

function MobileBottomNavContent() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi utama"
      className="glass-nav fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md overflow-hidden rounded-[1.5rem] p-1.5 md:hidden"
    >
      <div className="flex h-[62px] items-center justify-around gap-1 overflow-x-auto">
        {navItems.map(({ href, label, icon: Icon, action }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={isActive && !action ? "page" : undefined}
              className={`flex h-12 min-w-[66px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[10px] font-medium transition ${
                action
                  ? "neo-button bg-[#f2bd16] text-[#181914]"
                  : isActive
                    ? "bg-[#087e68]/10 text-[#087e68]"
                    : "text-[#62645c] hover:text-[#181914]"
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] ${action ? "stroke-[2.25]" : ""}`}
              />
              <span className="whitespace-nowrap">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function MobileBottomNav() {
  return (
    <Suspense fallback={null}>
      <MobileBottomNavContent />
    </Suspense>
  );
}
