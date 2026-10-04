import Link from "next/link";
import { CalendarIcon, CommentIcon, FolderIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Task } from "@/data/demo";

type TaskSummaryCardProps = {
  task: Task;
};

export function TaskSummaryCard({ task }: TaskSummaryCardProps) {
  return (
    <article className="grid gap-6 rounded-[10px] border border-line bg-surface px-5 py-6 sm:grid-cols-[1fr_121px] sm:items-center sm:px-10 sm:py-[25px]">
      <div className="min-w-0">
        <h3 className="font-heading text-lg font-semibold text-black">
          {task.title}
        </h3>
        <p className="mt-[7px] text-sm leading-none text-muted">
          {task.description}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-2">
            <FolderIcon className="size-4" />
            {task.projectName}
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-line" />
          <span className="inline-flex items-center gap-2">
            <CalendarIcon className="size-4" />
            {task.dueDate}
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-line" />
          <span className="inline-flex items-center gap-2">
            <CommentIcon className="size-4" />
            {task.comments}
            <span className="sr-only">commentaires</span>
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-9">
        <StatusBadge status={task.status} />
        <Link
          href={`/projects/${task.projectId}#${task.id}`}
          className="inline-flex h-[50px] w-[121px] items-center justify-center rounded-[10px] bg-ink text-base text-white transition-colors hover:bg-black"
        >
          Voir
        </Link>
      </div>
    </article>
  );
}
