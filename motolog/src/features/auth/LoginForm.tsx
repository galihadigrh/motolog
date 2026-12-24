"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { GoogleAuthButton } from "./GoogleAuthButton";

interface LoginFormProps {
  onPasswordFocusChange: (isFocused: boolean) => void;
  onLoginSuccess: () => void;
}

export function LoginForm({
  onPasswordFocusChange,
  onLoginSuccess,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (authError) {
      setError("Email atau password salah. Coba cek lagi.");
      return;
    }

    onLoginSuccess();
  };

  return (
    <div className="flex w-full flex-col justify-center p-6 sm:p-10">
      <div className="mb-6">
        <p className="text-xl font-bold tracking-tight text-white md:hidden">
          Moto<span className="text-[#00ff88]">Log</span>
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">Masuk ke MotoLog</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Catat jadwal ganti oli dan servis motor dengan rapi.
        </p>
      </div>

      {/* Login Google tidak memicu animasi tutup mata */}
      <GoogleAuthButton />

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-zinc-800" />
        <span className="text-xs text-zinc-500">atau masuk manual</span>
        <div className="h-px flex-1 bg-zinc-800" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="h-12 w-full rounded-xl border border-zinc-800 bg-[#050a08] px-4 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-[#00ff88] focus:shadow-[0_0_0_3px_rgba(0,255,136,0.12)]"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-medium text-zinc-300"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => onPasswordFocusChange(!showPassword)}
              onBlur={() => onPasswordFocusChange(false)}
              placeholder="Masukkan password"
              className="h-12 w-full rounded-xl border border-zinc-800 bg-[#050a08] px-4 pr-11 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-[#00ff88] focus:shadow-[0_0_0_3px_rgba(0,255,136,0.12)]"
            />
            <button
              type="button"
              onClick={() => {
                const next = !showPassword;
                setShowPassword(next);
                onPasswordFocusChange(!next);
              }}
              aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="motolog-glow h-12 w-full rounded-xl bg-[#00ff88] text-sm font-bold text-[#050505] transition hover:bg-[#10b981] disabled:opacity-60"
        >
          {loading ? "Memproses..." : "Masuk"}
        </button>
      </form>
    </div>
  );
}