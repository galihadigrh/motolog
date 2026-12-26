import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { PwaUpdates } from "@/components/PwaUpdates";

export const metadata: Metadata = {
  title: "MotoLog",
  description: "Catat jadwal ganti oli dan komponen motor secara manual.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#f5f3e4",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="font-sans antialiased selection:bg-[#f2bd16]/20 selection:text-[#087e68]">
        <Suspense fallback={null}>
          <PwaUpdates />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
