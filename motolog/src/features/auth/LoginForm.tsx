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
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const switchMode = (nextMode: "login" | "register") => {
    setMode(nextMode);
    setError(null);
    setSuccessMsg(null);
    setConfirmPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === "register") {
      if (password.length < 6) {
        setError("Password minimal 6 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Konfirmasi password tidak cocok.");
        return;
      }
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (authError) {
          setError(
            authError.message.toLowerCase().includes("invalid login credentials")
              ? "Email atau password salah. Coba cek lagi."
              : "Login gagal. Periksa koneksi internet lalu coba lagi."
          );
          return;
        }

        onLoginSuccess();
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/verify`,
        },
      });

      if (signUpError) {
        if (signUpError.message.toLowerCase().includes("already registered")) {
          setError("Email ini sudah terdaftar. Silakan masuk.");
        } else {
          setError(signUpError.message || "Gagal mendaftar. Coba lagi.");
        }
        return;
      }

      if (data.session) {
        onLoginSuccess();
      } else {
        setSuccessMsg(
          "Akun berhasil dibuat! Cek inbox emailmu untuk verifikasi sebelum masuk."
        );
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      }
    } catch {
      setError("Tidak dapat terhubung ke layanan login. Coba lagi sebentar.");
    } finally {
      setLoading(false);
    }
  };

  const isRegister = mode === "register";

  return (
    <div className="flex w-full flex-col justify-center p-6 sm:p-10">
      <div className="peacock-panel -mx-6 -mt-6 mb-6 p-6 sm:-mx-10 sm:-mt-10 sm:p-10 md:bg-none">
        <p className="text-xl font-bold tracking-tight text-white md:hidden">
          Moto<span className="text-[#64dff0]">Log</span>
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">
          {isRegister ? "Buat akun" : "Selamat datang"}
        </h1>
        <p className="mt-1 text-sm text-[#b1c4d6]">
          {isRegister
            ? "Buat akun baru untuk mulai mencatat servis motormu."
            : "Masuk untuk melihat jadwal servis motormu."}
        </p>
      </div>

      {/* Toggle Masuk / Daftar */}
      <div className="mb-5 grid grid-cols-2 rounded-xl border border-white/10 bg-[#091423] p-1">
        <button
          type="button"
          onClick={() => switchMode("login")}
          className={`h-11 rounded-lg text-sm font-semibold transition ${
            !isRegister
              ? "bg-[#64dff0] text-[#081626]"
              : "text-[#b1c4d6] hover:text-white"
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => switchMode("register")}
          className={`h-11 rounded-lg text-sm font-semibold transition ${
            isRegister
              ? "bg-[#64dff0] text-[#081626]"
              : "text-[#b1c4d6] hover:text-white"
          }`}
        >
          Daftar
        </button>
      </div>

      {/* Login Google tidak memicu animasi tutup mata */}
      <GoogleAuthButton />

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-zinc-800" />
        <span className="text-xs text-slate-400">
          atau gunakan email
        </span>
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
            className="h-12 w-full rounded-xl border border-zinc-800 bg-[#091423] px-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-[#64dff0] focus:shadow-[0_0_0_3px_rgba(52,211,153,0.12)]"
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
              minLength={isRegister ? 6 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => onPasswordFocusChange(!showPassword)}
              onBlur={() => onPasswordFocusChange(false)}
              placeholder={
                isRegister ? "Minimal 6 karakter" : "Masukkan password"
              }
              className="h-12 w-full rounded-xl border border-zinc-800 bg-[#091423] px-4 pr-11 text-sm text-white placeholder-slate-400 outline-none transition focus:border-[#64dff0] focus:shadow-[0_0_0_3px_rgba(52,211,153,0.12)]"
            />
            <button
              type="button"
              onClick={() => {
                const next = !showPassword;
                setShowPassword(next);
                onPasswordFocusChange(!next);
              }}
              aria-label={
                showPassword ? "Sembunyikan password" : "Lihat password"
              }
              className="absolute right-0 grid size-11 place-items-center top-1/2 -translate-y-1/2 text-slate-400 hover:text-zinc-200"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {isRegister && (
          <div>
            <label
              htmlFor="confirm-password"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Konfirmasi Password
            </label>
            <input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onFocus={() => onPasswordFocusChange(!showPassword)}
              onBlur={() => onPasswordFocusChange(false)}
              placeholder="Ulangi password"
              className="h-12 w-full rounded-xl border border-zinc-800 bg-[#091423] px-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-[#64dff0] focus:shadow-[0_0_0_3px_rgba(52,211,153,0.12)]"
            />
          </div>
        )}

        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        {successMsg && (
          <p className="rounded-lg border border-[#64dff0]/30 bg-[#64dff0]/10 px-3 py-2 text-xs text-[#8ceaf4]">
            {successMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="motolog-glow h-12 w-full rounded-xl bg-[#64dff0] text-sm font-bold text-[#081626] transition hover:bg-[#48c6de] disabled:opacity-60"
        >
          {loading
            ? "Memproses..."
            : isRegister
            ? "Daftar Sekarang"
            : "Masuk"}
        </button>
      </form>
    </div>
  );
}
