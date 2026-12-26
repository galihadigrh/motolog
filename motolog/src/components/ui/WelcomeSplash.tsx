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
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#fffef7] transition-opacity duration-400 ${
        phase === "exit" ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="absolute h-56 w-56 animate-[motologGlow_1.4s_ease-in-out_infinite] rounded-full bg-[#f2bd16]/10 blur-3xl motion-reduce:animate-none" />

      <div className="relative text-center">
        <h1 className="animate-[motologSplashIn_500ms_cubic-bezier(0.22,1,0.36,1)_both] text-5xl font-extrabold tracking-tight text-[#181914] md:text-6xl motion-reduce:animate-none">
          Moto<span className="text-[#087e68] drop-shadow-[0_0_18px_rgba(8,126,104,0.14)]">Log</span>
        </h1>
        <div className="mx-auto mt-3 h-0.5 w-28 overflow-hidden rounded-full bg-[#e6e2cf]">
          <div className="motolog-bar-fill h-full w-full origin-left bg-[#f2bd16] shadow-[0_0_10px_#f2bd16]" />
        </div>
        <p className="mt-3 text-xs tracking-widest uppercase text-[#62645c]">
          Menyiapkan garasi...
        </p>
      </div>
    </div>
  );
}
