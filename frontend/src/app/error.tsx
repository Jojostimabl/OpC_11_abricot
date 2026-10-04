"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RouteStateShell } from "@/components/layout/route-state-shell";

type ErrorPageProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <RouteStateShell>
      <section className="w-full max-w-[640px] rounded-xl border border-line bg-surface px-6 py-12 text-center shadow-[0_10px_30px_rgba(0,0,0,0.03)] sm:px-12 sm:py-16">
        <span
          aria-hidden="true"
          className="mx-auto grid size-16 place-items-center rounded-full bg-danger-soft font-heading text-3xl font-semibold text-danger"
        >
          !
        </span>
        <div role="alert">
          <h1 className="mt-6 font-heading text-2xl font-semibold text-ink sm:text-3xl">
            Une erreur est survenue
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-7 text-muted">
            Nous n’avons pas pu afficher cette page. Vous pouvez réessayer ou
            revenir au tableau de bord.
          </p>
          {error.digest ? (
            <p className="mt-3 break-all text-xs text-muted">
              Référence : {error.digest}
            </p>
          ) : null}
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={retry}
            className="min-h-12 rounded-lg bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-brand-strong"
          >
            Réessayer
          </button>
          <Link
            href="/dashboard"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-line bg-surface px-6 text-sm font-medium text-ink transition-colors hover:border-brand-strong hover:text-brand-strong"
          >
            Tableau de bord
          </Link>
        </div>
      </section>
    </RouteStateShell>
  );
}
