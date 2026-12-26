"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Wrench, Info, Plus } from "lucide-react";

const navItems = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/manage", label: "Kelola", icon: Wrench },
  {
    href: "/manage#vehicle-form",
    label: "Tambah motor",
    icon: Plus,
    action: true,
  },
  { href: "/about", label: "Tentang", icon: Info },
];

function MobileBottomNavContent() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi utama"
      className="glass-nav fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-lg overflow-hidden rounded-[1.75rem] p-1.5 md:hidden"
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
              className={`flex h-12 min-w-[66px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[10px] font-medium transition ${
                action
                  ? "bg-[#64dff0] text-[#07111e] shadow-[0_5px_18px_rgba(100,223,240,0.22)]"
                  : isActive
                    ? "bg-white/[0.08] text-[#8ceaf4]"
                    : "text-slate-400 hover:text-zinc-100"
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] ${action ? "stroke-[2.5]" : ""}`}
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
