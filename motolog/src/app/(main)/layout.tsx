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
    <div className="flex min-h-dvh flex-col">
      <DesktopNavbar />

      <header className="glass-nav fixed inset-x-4 top-[calc(0.75rem+env(safe-area-inset-top))] z-30 mx-auto flex h-12 max-w-md items-center justify-between rounded-2xl px-4 md:hidden">
        <span className="text-lg font-semibold tracking-tight text-[#181914]">
          Moto<span className="text-[#087e68]">Log</span>
        </span>
        <LogoutButton compact />
      </header>

      <main className="flex-1 pt-20 pb-28 md:pt-28 md:pb-12">
        <PageContainer>{children}</PageContainer>
      </main>

      <MobileBottomNav />
    </div>
  );
}
