import { DesktopNavbar } from "@/components/layout/DesktopNavbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { PageContainer } from "@/components/layout/PageContainer";
import { LogoutButton } from "@/features/auth/LogoutButton";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <DesktopNavbar />

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-emerald-500/15 bg-[#050505]/90 px-4 backdrop-blur-md md:hidden">
        <span className="text-lg font-bold tracking-tight text-white">
          Moto<span className="text-[#00ff88]">Log</span>
        </span>
        <LogoutButton compact />
      </header>

      <main className="flex-1 py-6 pb-24 md:py-8 md:pb-12">
        <PageContainer>{children}</PageContainer>
      </main>

      <MobileBottomNav />
    </div>
  );
}