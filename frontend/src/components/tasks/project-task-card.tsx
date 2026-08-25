"use client";

import { useModal } from "@/components/modals/modal-provider";
import { CalendarIcon, MoreIcon } from "@/components/ui/icons";
import { MemberChip } from "@/components/ui/member-chip";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Task } from "@/data/demo";

type ProjectTaskCardProps = {
  task: Task;
};

export function ProjectTaskCard({ task }: ProjectTaskCardProps) {
  const { openModal } = useModal();

  return (
    <article
      id={task.id}
      className="scroll-mt-28 rounded-xl border border-line bg-surface p-5 sm:px-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-ink">{task.title}</h3>
            <StatusBadge status={task.status} />
          </div>
          <p className="mt-1 text-sm leading-5 text-muted">
            {task.description}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal({ kind: "task-edit", task })}
          aria-label={`Modifier la tâche ${task.title}`}
          className="grid size-11 shrink-0 place-items-center rounded-lg border border-line text-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <MoreIcon className="size-5" />
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          Échéance : <CalendarIcon className="size-4" /> {task.dueDate}
        </span>
        <span className="inline-flex flex-wrap items-center gap-1.5">
          Assignée à :
          {task.assignees.map((member) => (
            <MemberChip key={member.initials} member={member} showName />
          ))}
        </span>
      </div>

      <div className="mt-5 border-t border-line pt-4 text-xs text-muted">
        Commentaires ({task.comments})
      </div>
    </article>
  );
}
