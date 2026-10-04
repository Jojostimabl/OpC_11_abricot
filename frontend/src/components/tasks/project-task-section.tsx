"use client";

import { useMemo, useState } from "react";
import { ProjectTaskCard } from "@/components/tasks/project-task-card";
import { CalendarIcon, ListIcon } from "@/components/ui/icons";
import { SearchField } from "@/components/ui/search-field";
import type { Member, Task, TaskStatus } from "@/data/demo";
import { filterTasks, sortTasksByPriority } from "@/lib/tasks/task-list";

type ProjectTaskSectionProps = {
  tasks: Task[];
  members: Member[];
};

const statusOptions: Array<{
  value: string;
  label: string;
  status?: TaskStatus;
}> = [
  { value: "all", label: "Statut" },
  { value: "todo", label: "À faire", status: "À faire" },
  { value: "doing", label: "En cours", status: "En cours" },
  { value: "done", label: "Terminée", status: "Terminée" },
  { value: "cancelled", label: "Annulée", status: "Annulée" },
];

export function ProjectTaskSection({
  tasks,
  members,
}: ProjectTaskSectionProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const selectedStatus = statusOptions.find(
    (option) => option.value === status,
  )?.status;
  const visibleTasks = useMemo(
    () => sortTasksByPriority(filterTasks(tasks, search, selectedStatus)),
    [tasks, search, selectedStatus],
  );

  return (
    <section
      aria-labelledby="project-tasks-title"
      className="mt-6 rounded-[10px] border border-line bg-surface p-5 sm:px-10 sm:py-8 lg:px-[59px] lg:py-10"
    >
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h2
            id="project-tasks-title"
            className="font-heading text-lg font-semibold text-ink"
          >
            Tâches
          </h2>
          <p className="mt-2 text-base text-muted">Par ordre de priorité</p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center xl:flex-nowrap">
          <span className="inline-flex h-[45px] items-center gap-3.5 rounded-lg bg-brand-soft px-4 text-sm text-brand-strong">
            <ListIcon className="size-4" /> Liste
          </span>
          <button
            type="button"
            disabled
            aria-label="Vue calendrier bientôt disponible"
            className="inline-flex h-[45px] cursor-not-allowed items-center gap-3.5 rounded-lg bg-surface px-4 text-sm text-muted opacity-70"
          >
            <CalendarIcon className="size-4" /> Calendrier
          </button>
          <label className="sr-only" htmlFor="task-status">
            Filtrer par statut
          </label>
          <select
            id="task-status"
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-[53px] min-w-[152px] rounded-lg border border-line-strong bg-surface px-4 text-sm text-muted hover:border-brand-strong"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <SearchField
            label="Rechercher dans les tâches du projet"
            placeholder="Rechercher une tâche"
            className="sm:w-[283px]"
            value={search}
            onChange={setSearch}
          />
        </div>
      </div>

      <p className="sr-only" role="status">
        {visibleTasks.length} tâche{visibleTasks.length > 1 ? "s" : ""} affichée{visibleTasks.length > 1 ? "s" : ""}.
      </p>
      <div className="mt-10 grid gap-4 px-0 sm:px-5 lg:px-10">
        {visibleTasks.length > 0 ? (
          visibleTasks.map((task) => (
            <ProjectTaskCard key={task.id} task={task} members={members} />
          ))
        ) : (
          <p className="rounded-lg bg-surface-muted p-6 text-sm text-muted">
            {search || status !== "all"
              ? "Aucune tâche ne correspond à ces critères."
              : "Aucune tâche n’est encore associée à ce projet."}
          </p>
        )}
      </div>
    </section>
  );
}
