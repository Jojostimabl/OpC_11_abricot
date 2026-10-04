"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarIcon } from "@/components/ui/icons";
import { SearchField } from "@/components/ui/search-field";
import { StatusBadge } from "@/components/ui/status-badge";
import { TaskSummaryCard } from "@/components/tasks/task-summary-card";
import type { Task, TaskStatus } from "@/data/demo";
import { filterTasks, filterTasksForMonth, sortTasksByPriority } from "@/lib/tasks/task-list";

const columns: TaskStatus[] = ["À faire", "En cours", "Terminée", "Annulée"];

type DashboardTaskSectionProps = {
  tasks: Task[];
  view: "list" | "kanban";
  currentMonth: string;
};

export function DashboardTaskSection({
  tasks,
  view,
  currentMonth,
}: DashboardTaskSectionProps) {
  const [search, setSearch] = useState("");
  const visibleTasks = useMemo(
    () => sortTasksByPriority(filterTasks(view === "kanban" ? filterTasksForMonth(tasks, currentMonth) : tasks, search)),
    [tasks, search, view, currentMonth],
  );

  if (view === "kanban") {
    return (
      <section aria-label="Tâches en vue Kanban" className="mt-[30px]">
        <p className="mb-4 text-sm text-muted">
          Tâches dont l’échéance est prévue ce mois-ci.
        </p>
        <SearchField
          label="Rechercher dans les tâches assignées"
          placeholder="Rechercher une tâche"
          value={search}
          onChange={setSearch}
        />
        <p className="sr-only" role="status">
          {visibleTasks.length} tâche{visibleTasks.length > 1 ? "s" : ""} affichée{visibleTasks.length > 1 ? "s" : ""}.
        </p>
        <div className="mt-5 grid gap-[22px] lg:grid-cols-2 xl:grid-cols-4">
          {columns.map((status) => {
            const columnTasks = visibleTasks.filter(
              (task) => task.status === status,
            );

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
                      <p className="mt-6 flex items-center gap-2 text-sm text-muted">
                        <CalendarIcon className="size-4" /> {task.dueDate}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    );
  }

  return (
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
          value={search}
          onChange={setSearch}
        />
      </div>
      <p className="sr-only" role="status">
        {visibleTasks.length} tâche{visibleTasks.length > 1 ? "s" : ""} affichée{visibleTasks.length > 1 ? "s" : ""}.
      </p>
      <div className="mt-10 grid gap-[17px]">
        {visibleTasks.length > 0 ? (
          visibleTasks.map((task) => (
            <TaskSummaryCard key={task.id} task={task} />
          ))
        ) : (
          <p className="rounded-lg bg-surface-muted p-6 text-sm text-muted">
            {search
              ? "Aucune tâche ne correspond à votre recherche."
              : "Aucune tâche ne vous est assignée pour le moment."}
          </p>
        )}
      </div>
    </section>
  );
}
