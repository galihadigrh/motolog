"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { GoogleAuthButton } from "./GoogleAuthButton";

interface LoginFormProps {
  onLoginSuccess: () => void;
}

export function LoginForm({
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

        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError || !sessionData.session) {
          setError("Login berhasil, tapi sesi belum tersimpan. Coba masuk lagi.");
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
    <div className="flex w-full flex-col justify-center p-6 sm:p-10 lg:p-14">
      <div className="mb-7 lg:mb-9">
        <p className="mb-8 text-xl font-semibold tracking-tight text-[#181914] md:hidden">
          Moto<span className="text-[#087e68]">Log</span>
        </p>
        <h1 className="mt-1 text-3xl font-semibold text-[#181914]">
          {isRegister ? "Buat akun" : "Selamat datang"}
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-[#62645c]">
          {isRegister
            ? "Buat akun baru untuk mulai mencatat servis motormu."
            : "Masuk untuk melihat jadwal servis motormu."}
        </p>
      </div>

      {/* Toggle Masuk / Daftar */}
      <div className="mb-6 grid grid-cols-2 rounded-xl border border-[#20211d]/15 bg-[#fffef7] p-1">
        <button
          type="button"
          onClick={() => switchMode("login")}
          className={`h-11 rounded-lg text-sm font-medium transition ${
            !isRegister
              ? "bg-[#f2bd16] text-[#181914]"
              : "text-[#62645c] hover:text-[#181914]"
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => switchMode("register")}
          className={`h-11 rounded-lg text-sm font-medium transition ${
            isRegister
              ? "bg-[#f2bd16] text-[#181914]"
              : "text-[#62645c] hover:text-[#181914]"
          }`}
        >
          Daftar
        </button>
      </div>

      {/* Login Google tidak memicu animasi tutup mata */}
      <GoogleAuthButton />

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#e8e5d7]" />
        <span className="text-xs text-[#62645c]">atau gunakan email</span>
        <div className="h-px flex-1 bg-[#e8e5d7]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-[#303129]"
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
            className="h-12 w-full rounded-xl border border-[#20211d]/20 bg-[#fffef7] px-4 text-base text-[#181914] placeholder-[#85867e] outline-none transition focus:border-[#f2bd16] focus:shadow-[0_0_0_3px_rgba(8,126,104,0.12)]"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium text-[#303129]"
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
              placeholder={
                isRegister ? "Minimal 6 karakter" : "Masukkan password"
              }
              className="h-12 w-full rounded-xl border border-[#20211d]/20 bg-[#fffef7] px-4 pr-11 text-base text-[#181914] placeholder-[#85867e] outline-none transition focus:border-[#f2bd16] focus:shadow-[0_0_0_3px_rgba(8,126,104,0.12)]"
            />
            <button
              type="button"
              onClick={() => {
                const next = !showPassword;
                setShowPassword(next);
              }}
              aria-label={
                showPassword ? "Sembunyikan password" : "Lihat password"
              }
              className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg text-[#62645c] hover:text-[#181914]"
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
              className="mb-2 block text-sm font-medium text-[#303129]"
            >
              Konfirmasi Password
            </label>
            <input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password"
              className="h-12 w-full rounded-xl border border-[#20211d]/20 bg-[#fffef7] px-4 text-base text-[#181914] placeholder-[#85867e] outline-none transition focus:border-[#f2bd16] focus:shadow-[0_0_0_3px_rgba(8,126,104,0.12)]"
            />
          </div>
        )}

        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-[#b42318]">
            {error}
          </p>
        )}

        {successMsg && (
          <p className="rounded-lg border border-[#f2bd16]/30 bg-[#f2bd16]/10 px-3 py-2 text-xs text-[#087e68]">
            {successMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="motolog-glow h-12 w-full rounded-xl bg-[#f2bd16] text-sm font-semibold text-[#181914] transition hover:bg-[#ffcf2e] disabled:opacity-60"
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
