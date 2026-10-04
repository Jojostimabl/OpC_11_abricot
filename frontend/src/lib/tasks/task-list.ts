import type { Task, TaskStatus } from "../../data/demo";

const priorityRank: Record<Task["priority"], number> = {
  URGENT: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr-FR");
}

export function sortTasksByPriority(tasks: readonly Task[]): Task[] {
  return [...tasks].sort(
    (first, second) =>
      priorityRank[first.priority] - priorityRank[second.priority],
  );
}

export function filterTasks(
  tasks: readonly Task[],
  query: string,
  status?: TaskStatus,
): Task[] {
  const needle = normalize(query.trim());

  return tasks.filter((task) => {
    if (status && task.status !== status) return false;
    if (!needle) return true;

    return normalize(
      `${task.title} ${task.description} ${task.projectName}`,
    ).includes(needle);
  });
}

export function filterTasksForMonth(tasks: readonly Task[], month: string): Task[] {
  return tasks.filter((task) => task.dueDateISO.startsWith(`${month}-`));
}
