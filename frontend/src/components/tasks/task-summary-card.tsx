import Link from "next/link";
import { CalendarIcon, CommentIcon, FolderIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Task } from "@/data/demo";

type TaskSummaryCardProps = {
  task: Task;
};

export function TaskSummaryCard({ task }: TaskSummaryCardProps) {
  return (
    <article className="grid gap-5 rounded-xl border border-line bg-surface p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:px-6">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-ink">{task.title}</h3>
          <StatusBadge status={task.status} />
        </div>
        <p className="mt-1 text-sm leading-5 text-muted">{task.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <FolderIcon className="size-4" />
            {task.projectName}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarIcon className="size-4" />
            {task.dueDate}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CommentIcon className="size-4" />
            {task.comments}
            <span className="sr-only">commentaires</span>
          </span>
        </div>
      </div>
      <Link
        href={`/projects/${task.projectId}#${task.id}`}
        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-black sm:min-w-24"
      >
        Voir
      </Link>
    </article>
  );
}
