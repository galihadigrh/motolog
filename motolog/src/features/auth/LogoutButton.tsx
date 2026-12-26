"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface LogoutButtonProps {
  className?: string;
  compact?: boolean;
}

export function LogoutButton({
  className = "",
  compact = false,
}: LogoutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      title="Keluar"
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#20211d]/20 bg-[#fffef7] px-3 py-2 text-xs font-medium text-[#62645c] transition hover:border-white/20 hover:bg-[#087e68]/10 hover:text-[#181914] disabled:opacity-50 ${className}`}
    >
      <LogOut className="h-4 w-4" />
      {!compact && <span>{loading ? "Keluar..." : "Logout"}</span>}
    </button>
  );
}
