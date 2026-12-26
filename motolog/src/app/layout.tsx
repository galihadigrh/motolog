import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaUpdates } from "@/components/PwaUpdates";

export const metadata: Metadata = {
  title: "MotoLog",
  description: "Catat jadwal ganti oli dan komponen motor secara manual.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#080f1c",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="font-sans antialiased selection:bg-[#64dff0]/20 selection:text-[#64dff0]">
        <PwaUpdates />
        {children}
      </body>
    </html>
  );
}
