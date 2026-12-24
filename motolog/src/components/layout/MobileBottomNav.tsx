"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Wrench, Info } from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/manage", label: "Kelola", icon: Wrench },
  { href: "/about", label: "About", icon: Info },
];

function MobileBottomNavContent() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-emerald-500/15 bg-[#050505]/95 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="grid h-16 grid-cols-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 text-xs font-medium transition ${
                isActive ? "text-[#00ff88]" : "text-zinc-500 hover:text-zinc-200"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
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