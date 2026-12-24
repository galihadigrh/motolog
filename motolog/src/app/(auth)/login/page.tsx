"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MascotEyes } from "@/features/auth/MascotEyes";
import { LoginForm } from "@/features/auth/LoginForm";
import { WelcomeSplash } from "@/components/ui/WelcomeSplash";

export default function LoginPage() {
  const router = useRouter();
  const [isCoveringEyes, setIsCoveringEyes] = useState(false);
  const [showSplash, setShowSplash] = useState(false);

  if (showSplash) {
    return <WelcomeSplash onFinish={() => router.push("/")} />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 md:px-8">
      <div className="motolog-card grid w-full max-w-4xl grid-cols-1 overflow-hidden md:grid-cols-2">
        {/* Karakter kartun khusus desktop */}
        <div className="hidden border-r border-emerald-500/15 md:block">
          <MascotEyes isCoveringEyes={isCoveringEyes} />
        </div>

        {/* Form login (tampil di desktop & mobile) */}
        <LoginForm
          onPasswordFocusChange={setIsCoveringEyes}
          onLoginSuccess={() => setShowSplash(true)}
        />
      </div>
    </main>
  );
}