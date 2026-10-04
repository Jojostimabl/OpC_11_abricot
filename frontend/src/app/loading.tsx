import { RouteStateShell } from "@/components/layout/route-state-shell";

export default function Loading() {
  return (
    <RouteStateShell>
      <section
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label="Chargement de la page"
        className="w-full max-w-[920px] rounded-xl border border-line bg-surface p-6 shadow-[0_10px_30px_rgba(0,0,0,0.03)] sm:p-10"
      >
        <div aria-hidden="true" className="animate-pulse">
          <div className="h-7 w-48 rounded bg-surface-muted" />
          <div className="mt-4 h-4 w-full max-w-sm rounded bg-surface-muted" />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="min-h-44 rounded-lg border border-line p-5"
              >
                <div className="h-5 w-2/3 rounded bg-surface-muted" />
                <div className="mt-4 h-3 w-full rounded bg-surface-muted" />
                <div className="mt-2 h-3 w-4/5 rounded bg-surface-muted" />
                <div className="mt-10 h-2 w-full rounded-full bg-surface-muted" />
                <div className="mt-5 h-6 w-28 rounded-full bg-brand-soft" />
              </div>
            ))}
          </div>
        </div>
        <span className="sr-only">Chargement en cours…</span>
      </section>
    </RouteStateShell>
  );
}
