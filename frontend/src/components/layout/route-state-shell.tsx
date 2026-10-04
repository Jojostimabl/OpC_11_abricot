import type { ReactNode } from "react";
import { BrandMark } from "@/components/layout/brand-mark";

type RouteStateShellProps = {
  children: ReactNode;
};

export function RouteStateShell({ children }: RouteStateShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <a
        href="#contenu-principal"
        className="fixed top-3 left-3 z-50 -translate-y-24 rounded-md bg-ink px-4 py-3 text-sm text-white focus:translate-y-0"
      >
        Aller au contenu principal
      </a>

      <header className="bg-surface shadow-[0_4px_12px_1px_rgba(0,0,0,0.02)]">
        <div className="mx-auto flex min-h-[94px] w-full max-w-[1440px] items-center px-4 sm:px-8 lg:px-[100px]">
          <BrandMark />
        </div>
      </header>

      <main
        id="contenu-principal"
        className="mx-auto flex w-full max-w-[1280px] flex-1 items-center justify-center px-4 py-12 sm:px-8"
      >
        {children}
      </main>

      <footer className="bg-surface">
        <div className="mx-auto flex min-h-[68px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-[30px]">
          <BrandMark compact linked={false} decorative />
          <p className="text-base text-black">Abricot 2025</p>
        </div>
      </footer>
    </div>
  );
}
