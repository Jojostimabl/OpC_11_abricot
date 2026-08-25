import type { Metadata } from "next";
import Link from "next/link";
import { ModalTrigger } from "@/components/modals/modal-trigger";
import { CalendarIcon, ListIcon } from "@/components/ui/icons";
import { PageHeading } from "@/components/ui/page-heading";
import { SearchField } from "@/components/ui/search-field";
import { StatusBadge } from "@/components/ui/status-badge";
import { TaskSummaryCard } from "@/components/tasks/task-summary-card";
import { tasks, type TaskStatus } from "@/data/demo";

export const metadata: Metadata = {
  title: "Tableau de bord | Abricot",
};

type DashboardPageProps = {
  searchParams: Promise<{ view?: string | string[] }>;
};

const columns: TaskStatus[] = ["À faire", "En cours", "Terminée"];

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const query = await searchParams;
  const view = query.view === "kanban" ? "kanban" : "list";

  return (
    <div>
      <PageHeading
        title="Tableau de bord"
        description="Bonjour Alice Dupont, voici un aperçu de vos projets et tâches."
        action={
          <ModalTrigger
            modal={{ kind: "project-create" }}
            label="+ Créer un projet"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-black"
          />
        }
      />

      <div className="mt-9 flex gap-2" aria-label="Mode d’affichage">
        <Link
          href="/dashboard"
          aria-current={view === "list" ? "page" : undefined}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-medium ${
            view === "list"
              ? "bg-brand-soft text-brand-strong"
              : "bg-surface text-muted hover:text-ink"
          }`}
        >
          <ListIcon className="size-4" />
          Liste
        </Link>
        <Link
          href="/dashboard?view=kanban"
          aria-current={view === "kanban" ? "page" : undefined}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-medium ${
            view === "kanban"
              ? "bg-brand-soft text-brand-strong"
              : "bg-surface text-muted hover:text-ink"
          }`}
        >
          <CalendarIcon className="size-4" />
          Kanban
        </Link>
      </div>

      <section
        aria-labelledby="assigned-tasks-title"
        className="mt-5 rounded-xl border border-line bg-surface p-4 sm:p-6 lg:p-8"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="assigned-tasks-title" className="font-semibold text-ink">
              Mes tâches assignées
            </h2>
            <p className="mt-1 text-sm text-muted">Par ordre de priorité</p>
          </div>
          <SearchField
            label="Rechercher dans les tâches assignées"
            placeholder="Rechercher une tâche"
          />
        </div>

        {view === "list" ? (
          <div className="mt-7 grid gap-3">
            {tasks.map((task) => (
              <TaskSummaryCard key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div className="mt-7 grid gap-4 lg:grid-cols-3">
            {columns.map((status) => {
              const columnTasks = tasks.filter(
                (task) => task.status === status,
              );

              return (
                <section
                  key={status}
                  aria-labelledby={`column-${status}`}
                  className="rounded-xl bg-surface-muted p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3
                      id={`column-${status}`}
                      className="font-semibold text-ink"
                    >
                      {status}
                    </h3>
                    <span className="grid size-7 place-items-center rounded-full bg-surface text-xs text-muted">
                      {columnTasks.length}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-3">
                    {columnTasks.map((task) => (
                      <article
                        key={task.id}
                        className="rounded-lg border border-line bg-surface p-4"
                      >
                        <StatusBadge status={task.status} />
                        <h4 className="mt-3 font-semibold text-ink">
                          <Link
                            href={`/projects/${task.projectId}#${task.id}`}
                            className="rounded-sm hover:text-brand-strong"
                          >
                            {task.title}
                          </Link>
                        </h4>
                        <p className="mt-2 text-sm leading-5 text-muted">
                          {task.projectName}
                        </p>
                        <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted">
                          <CalendarIcon className="size-4" />
                          {task.dueDate}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
