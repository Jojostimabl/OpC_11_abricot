import type { Metadata } from "next";
import Link from "next/link";
import { ModalTrigger } from "@/components/modals/modal-trigger";
import { CalendarIcon, ListIcon } from "@/components/ui/icons";
import { PageHeading } from "@/components/ui/page-heading";
import { DashboardTaskSection } from "@/components/tasks/dashboard-task-section";
import { getAssignedTasks } from "@/lib/api/project-data";
import { requireCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Tableau de bord | Abricot",
};

type DashboardPageProps = {
  searchParams: Promise<{ view?: string | string[] }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const user = await requireCurrentUser();
  const [query, tasks] = await Promise.all([searchParams, getAssignedTasks()]);
  const view = query.view === "kanban" ? "kanban" : "list";
  const monthParts = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const currentMonth = `${monthParts.find((part) => part.type === "year")?.value}-${monthParts.find((part) => part.type === "month")?.value}`;
  const displayName = user.name?.trim() || user.email;

  return (
    <div>
      <PageHeading
        title="Tableau de bord"
        description={`Bonjour ${displayName}, voici un aperçu de vos projets et tâches`}
        action={
          <ModalTrigger
            modal={{ kind: "project-create" }}
            label="+ Créer un projet"
            className="inline-flex h-[50px] min-w-[181px] items-center justify-center rounded-[10px] bg-ink px-6 text-base text-white transition-colors hover:bg-black"
          />
        }
      />

      <div className="mt-[60px] flex gap-2.5" aria-label="Mode d’affichage">
        <Link
          href="/dashboard"
          aria-current={view === "list" ? "page" : undefined}
          className={`inline-flex h-[45px] items-center gap-3.5 rounded-lg px-4 text-sm ${
            view === "list"
              ? "bg-brand-soft text-brand-strong"
              : "bg-surface text-brand-strong hover:bg-brand-soft"
          }`}
        >
          <ListIcon className="size-4" />
          Liste
        </Link>
        <Link
          href="/dashboard?view=kanban"
          aria-current={view === "kanban" ? "page" : undefined}
          className={`inline-flex h-[45px] items-center gap-3.5 rounded-lg px-4 text-sm ${
            view === "kanban"
              ? "bg-brand-soft text-brand-strong"
              : "bg-surface text-brand-strong hover:bg-brand-soft"
          }`}
        >
          <CalendarIcon className="size-4" />
          Kanban
        </Link>
      </div>

      <DashboardTaskSection tasks={tasks} view={view} currentMonth={currentMonth} />
    </div>
  );
}
