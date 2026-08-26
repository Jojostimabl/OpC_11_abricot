"use client";

import { useModal } from "@/components/modals/modal-provider";
import { CalendarIcon, ChevronDownIcon, MoreIcon } from "@/components/ui/icons";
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
      className="scroll-mt-28 rounded-[10px] border border-line bg-surface px-5 py-6 sm:px-10 sm:py-[25px]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-lg font-semibold text-black">
              {task.title}
            </h3>
            <StatusBadge status={task.status} />
          </div>
          <p className="mt-[7px] text-sm leading-none text-muted">
            {task.description}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal({ kind: "task-edit", task })}
          aria-label={`Modifier la tâche ${task.title}`}
          className="grid size-[57px] shrink-0 place-items-center rounded-[10px] border border-line text-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <MoreIcon className="size-5" />
        </button>
      </div>

      <div className="mt-6 grid gap-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1">
          Échéance : <CalendarIcon className="size-4" />
          <strong className="font-normal text-ink">{task.dueDate}</strong>
        </span>
        <span className="inline-flex flex-wrap items-center gap-2">
          Assignée à :
          {task.assignees.map((member) => (
            <MemberChip key={member.initials} member={member} showName />
          ))}
        </span>
      </div>

      <button
        type="button"
        className="mt-6 flex w-full items-center justify-between border-t border-line pt-5 text-sm text-ink"
      >
        Commentaires ({task.comments})
        <ChevronDownIcon className="size-4 rotate-180" />
      </button>
    </article>
  );
}
