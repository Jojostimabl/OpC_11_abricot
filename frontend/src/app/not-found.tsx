import type { Metadata } from "next";
import Link from "next/link";
import { RouteStateShell } from "@/components/layout/route-state-shell";

export const metadata: Metadata = {
  title: "Page introuvable | Abricot",
};

export default function NotFound() {
  return (
    <RouteStateShell>
      <section className="w-full max-w-[640px] rounded-xl border border-line bg-surface px-6 py-12 text-center shadow-[0_10px_30px_rgba(0,0,0,0.03)] sm:px-12 sm:py-16">
        <p className="font-heading text-6xl font-semibold text-brand-strong sm:text-7xl">
          404
        </p>
        <h1 className="mt-5 font-heading text-2xl font-semibold text-ink sm:text-3xl">
          Cette page n’existe pas
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-muted">
          L’adresse est peut-être incorrecte ou la page a été déplacée.
          Retrouvez vos projets depuis le tableau de bord.
        </p>
        <Link
          href="/dashboard"
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-lg bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-brand-strong"
        >
          Retour au tableau de bord
        </Link>
      </section>
    </RouteStateShell>
  );
}
