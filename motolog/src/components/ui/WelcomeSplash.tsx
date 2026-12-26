"use client";

import { useEffect, useState } from "react";

interface WelcomeSplashProps {
  onFinish: () => void;
}

export function WelcomeSplash({ onFinish }: WelcomeSplashProps) {
  const [phase, setPhase] = useState<"enter" | "exit">("enter");

  useEffect(() => {
    const exitTimer = setTimeout(() => setPhase("exit"), 1050);
    const doneTimer = setTimeout(() => onFinish(), 1450);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#091423] transition-opacity duration-400 ${
        phase === "exit" ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="absolute h-56 w-56 rounded-full bg-[#64dff0]/10 blur-3xl" />

      <div className="relative text-center">
        <h1 className="animate-pulse text-5xl font-extrabold tracking-tight text-white md:text-6xl">
          Moto<span className="text-[#64dff0] drop-shadow-[0_0_18px_rgba(0,255,136,0.6)]">Log</span>
        </h1>
        <div className="mx-auto mt-3 h-0.5 w-28 overflow-hidden rounded-full bg-emerald-950">
          <div className="h-full w-full origin-left bg-[#64dff0] shadow-[0_0_10px_#64dff0]" />
        </div>
        <p className="mt-3 text-xs tracking-widest uppercase text-slate-400">
          Menyiapkan garasi...
        </p>
      </div>
    </div>
  );
}