"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function PwaUpdates() {
  const pathname = usePathname();
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (
      !("serviceWorker" in navigator) ||
      process.env.NODE_ENV !== "production" ||
      !window.matchMedia("(max-width: 767px)").matches
    ) return;

    let registration: ServiceWorkerRegistration;
    let updateTimer: ReturnType<typeof setInterval>;
    let isFirstInstall = true;

    const watchRegistration = (nextRegistration: ServiceWorkerRegistration) => {
      registration = nextRegistration;
      if (registration.waiting && navigator.serviceWorker.controller) setWaitingWorker(registration.waiting);
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed") {
            if (navigator.serviceWorker.controller) setWaitingWorker(worker);
            else isFirstInstall = false;
          }
        });
      });
    };

    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((nextRegistration) => {
        watchRegistration(nextRegistration);
        updateTimer = setInterval(() => void registration.update(), 60 * 60 * 1000);
      })
      .catch((error: unknown) => console.error("Gagal mendaftarkan service worker:", error));

    const onControllerChange = () => window.location.reload();
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    return () => {
      clearInterval(updateTimer);
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    const onInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onInstallPrompt);
  }, []);

  async function installApp() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  }

  function updateApp() {
    waitingWorker?.postMessage({ type: "SKIP_WAITING" });
  }

  if (!waitingWorker && !installPrompt) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`glass-nav fixed inset-x-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl p-3 md:hidden ${
        pathname === "/login"
          ? "top-[calc(0.75rem+env(safe-area-inset-top))]"
          : "bottom-[calc(5.75rem+env(safe-area-inset-bottom))]"
      }`}
    >
      {waitingWorker ? (
        <>
          <p className="text-sm text-[#181914]">Pembaruan MotoLog tersedia.</p>
          <button onClick={updateApp} className="min-h-11 shrink-0 rounded-xl bg-[#f2bd16] px-4 py-2 text-sm font-semibold text-[#181914]">Perbarui sekarang</button>
        </>
      ) : installPrompt ? (
        <>
          <p className="text-sm text-[#181914]">Pasang MotoLog di perangkat ini.</p>
          <button onClick={installApp} className="min-h-11 shrink-0 rounded-xl bg-[#f2bd16] px-4 py-2 text-sm font-semibold text-[#181914]">Pasang aplikasi</button>
        </>
      ) : null}
    </div>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}
