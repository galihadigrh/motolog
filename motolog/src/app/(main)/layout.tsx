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

      <header className="glass-nav fixed inset-x-3 top-3 z-30 mx-auto flex h-12 max-w-lg items-center justify-between rounded-full px-4 md:hidden">
        <span className="text-lg font-bold tracking-tight text-white">
          Moto<span className="text-[#64dff0]">Log</span>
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
