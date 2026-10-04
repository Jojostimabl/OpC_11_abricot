import type { TaskStatus } from "@/data/demo";

type StatusBadgeProps = {
  status: TaskStatus;
};

const statusStyles: Record<TaskStatus, string> = {
  "À faire": "bg-danger-soft text-danger",
  "En cours": "bg-warning-soft text-warning",
  Terminée: "bg-success-soft text-success",
  Annulée: "bg-surface-muted text-muted",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex h-[25px] items-center rounded-full px-4 text-sm font-normal ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
