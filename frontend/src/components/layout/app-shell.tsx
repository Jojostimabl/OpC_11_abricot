import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { BrandMark } from "@/components/layout/brand-mark";
import { PrimaryNavigation } from "@/components/layout/primary-navigation";

type AppShellProps = {
  children: ReactNode;
};

function NavigationFallback() {
  return <div aria-hidden="true" className="h-11 w-30 sm:w-82" />;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <a
        href="#contenu-principal"
        className="fixed top-3 left-3 z-50 -translate-y-24 rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white focus:translate-y-0"
      >
        Aller au contenu principal
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto grid min-h-18 w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <div className="justify-self-start">
            <BrandMark />
          </div>

          <Suspense fallback={<NavigationFallback />}>
            <PrimaryNavigation />
          </Suspense>

          <Link
            href="/account"
            aria-label="Ouvrir le compte d’Alice Dupont"
            className="flex min-h-11 items-center gap-3 justify-self-end rounded-full p-1 transition-colors hover:bg-surface-muted xl:pl-3"
          >
            <span className="hidden text-right xl:block">
              <span className="block text-sm font-semibold text-ink">
                Alice Dupont
              </span>
              <span className="block text-xs text-muted">Mon compte</span>
            </span>
            <span className="grid size-11 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-ink">
              AD
            </span>
          </Link>
        </div>
      </header>

      <main
        id="contenu-principal"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-14"
      >
        {children}
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandMark compact />
          <p className="text-xs text-muted">
            Abricot {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
