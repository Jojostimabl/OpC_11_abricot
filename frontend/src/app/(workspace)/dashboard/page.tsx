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
        description="Bonjour Alice Dupont, voici un aperçu de vos projets et tâches"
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

      {view === "list" ? (
        <section
          aria-labelledby="assigned-tasks-title"
          className="mt-[30px] rounded-[10px] border border-line bg-surface p-5 sm:px-10 sm:py-8 lg:px-[59px] lg:py-10"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2
                id="assigned-tasks-title"
                className="font-heading text-lg font-semibold text-ink"
              >
                Mes tâches assignées
              </h2>
              <p className="mt-2 text-base text-muted">Par ordre de priorité</p>
            </div>
            <SearchField
              label="Rechercher dans les tâches assignées"
              placeholder="Rechercher une tâche"
            />
          </div>
          <div className="mt-10 grid gap-[17px]">
            {tasks.map((task) => (
              <TaskSummaryCard key={task.id} task={task} />
            ))}
          </div>
        </section>
      ) : (
        <section
          aria-label="Tâches en vue Kanban"
          className="mt-[30px] grid gap-[22px] lg:grid-cols-3"
        >
          {columns.map((status) => {
            const columnTasks = tasks.filter((task) => task.status === status);
            return (
              <section
                key={status}
                className="rounded-[10px] border border-line bg-surface p-6"
              >
                <div className="flex items-center gap-2">
                  <h2 className="font-heading text-lg font-semibold text-ink">
                    {status}
                  </h2>
                  <span className="grid h-[25px] min-w-[41px] place-items-center rounded-full bg-surface-muted px-2 text-xs text-muted">
                    {columnTasks.length}
                  </span>
                </div>
                <div className="mt-10 grid gap-4">
                  {columnTasks.map((task) => (
                    <article
                      key={task.id}
                      className="rounded-[10px] border border-line bg-surface p-6"
                    >
                      <StatusBadge status={task.status} />
                      <h3 className="mt-4 font-heading text-lg font-semibold text-ink">
                        <Link
                          href={`/projects/${task.projectId}#${task.id}`}
                          className="hover:text-brand-strong"
                        >
                          {task.title}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm text-muted">
                        {task.description}
                      </p>
                      <p className="mt-6 flex items-center gap-2 text-xs text-muted">
                        <CalendarIcon className="size-4" /> {task.dueDate}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </section>
      )}
    </div>
  );
}
