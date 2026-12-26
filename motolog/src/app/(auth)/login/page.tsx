"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Wrench } from "lucide-react";
import { LoginForm } from "@/features/auth/LoginForm";
import { WelcomeSplash } from "@/components/ui/WelcomeSplash";

export default function LoginPage() {
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(false);

  if (showSplash) {
    return <WelcomeSplash onFinish={() => router.push("/")} />;
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-8 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[1.75rem] border-[1.5px] border-[#20211d] bg-[#fffef7] shadow-[0_5px_0_rgba(24,25,20,0.1)] md:grid-cols-[1fr_1fr]">
        <section className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#f2bd16] p-10 md:flex lg:p-14">
          <div className="relative z-10">
            <p className="text-xl font-semibold tracking-tight">MotoLog</p>
            <h1 className="mt-20 max-w-sm text-5xl font-bold leading-[1.05] tracking-[-0.05em]">
              Rawat motor, tanpa lupa.
            </h1>
            <p className="mt-5 max-w-sm text-base leading-7 text-[#3f3510]">
              Jadwal servis dan catatan kendaraanmu, tertata dalam satu tempat.
            </p>
          </div>
          <div className="relative z-10 flex items-center gap-3 rounded-2xl border-[1.5px] border-[#20211d] bg-[#fff8d5] p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl border-[1.5px] border-[#20211d] bg-[#087e68] text-[#fffef7]">
              <Wrench className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Semua perawatan tercatat</p>
              <p className="mt-0.5 text-xs text-[#62645c]">Lebih siap di setiap perjalanan.</p>
            </div>
            <ArrowRight className="ml-auto size-4" />
          </div>
          <div className="pointer-events-none absolute -bottom-24 -right-16 size-72 rounded-full border-[1.5px] border-[#20211d]/20" />
          <div className="pointer-events-none absolute -bottom-12 -right-4 size-48 rounded-full border-[1.5px] border-[#20211d]/20" />
        </section>

        <LoginForm onLoginSuccess={() => setShowSplash(true)} />
      </div>
    </main>
  );
}
