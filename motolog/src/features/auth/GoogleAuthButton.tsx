"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function GoogleAuthButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loginInProgress = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") !== "auth") return;

    const reason = params.get("reason");
    const callbackMessages: Record<string, string> = {
      provider: "Google membatalkan proses masuk. Coba lagi.",
      missing_code: "Google tidak mengirim kode masuk. Coba mulai lagi.",
      exchange: "Login Google berhasil, tetapi sesi MotoLog belum tersimpan. Coba lagi.",
      session: "Sesi belum bisa dibaca MotoLog. Coba login lagi.",
    };
    setError(
      callbackMessages[reason ?? ""] ??
        "Login Google belum selesai. Coba lagi."
    );
  }, []);

  const handleGoogleLogin = async () => {
    if (loginInProgress.current) return;
    loginInProgress.current = true;
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (authError) {
        setError("Gagal menghubungkan ke Google. Coba lagi.");
        loginInProgress.current = false;
        setLoading(false);
      }
    } catch {
      setError("Tidak dapat terhubung ke layanan login. Coba lagi sebentar.");
      loginInProgress.current = false;
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#20211d] bg-[#fffef7]/80 px-4 text-sm font-medium text-[#181914] transition hover:border-[#f2bd16]/50 hover:bg-[#fffef7] disabled:opacity-60"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
          />
        </svg>
        <span>{loading ? "Menghubungkan..." : "Masuk dengan Google"}</span>
      </button>
      {error && (
        <p role="alert" className="mt-2 text-xs text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  );
}
