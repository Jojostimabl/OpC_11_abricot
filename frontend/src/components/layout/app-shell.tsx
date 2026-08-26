import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { BrandMark } from "@/components/layout/brand-mark";
import { PrimaryNavigation } from "@/components/layout/primary-navigation";

type AppShellProps = {
  children: ReactNode;
};

function NavigationFallback() {
  return <div aria-hidden="true" className="h-[78px] w-30 sm:w-[512px]" />;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <a
        href="#contenu-principal"
        className="fixed top-3 left-3 z-50 -translate-y-24 rounded-md bg-ink px-4 py-3 text-sm text-white focus:translate-y-0"
      >
        Aller au contenu principal
      </a>

      <header className="sticky top-0 z-40 bg-surface shadow-[0_4px_12px_1px_rgba(0,0,0,0.02)]">
        <div className="mx-auto grid min-h-[94px] w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-8 lg:px-[100px]">
          <div className="justify-self-start">
            <BrandMark />
          </div>

          <Suspense fallback={<NavigationFallback />}>
            <PrimaryNavigation />
          </Suspense>

          <Link
            href="/account"
            aria-label="Ouvrir le compte d’Alice Dupont"
            className="grid size-[65px] place-items-center justify-self-end rounded-full bg-brand-soft text-sm tracking-[0.02em] text-[#0f0f0f] transition-colors hover:bg-brand focus:bg-brand-strong focus:text-white"
          >
            AD
          </Link>
        </div>
      </header>

      <main
        id="contenu-principal"
        className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-10 sm:px-8 lg:px-8 lg:py-[76px]"
      >
        {children}
      </main>

      <footer className="bg-surface">
        <div className="mx-auto flex min-h-[68px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-[30px]">
          <BrandMark compact />
          <p className="text-base text-black">Abricot 2025</p>
        </div>
      </footer>
    </div>
  );
}
