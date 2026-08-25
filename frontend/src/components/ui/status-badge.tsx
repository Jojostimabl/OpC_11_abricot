import type { TaskStatus } from "@/data/demo";

type StatusBadgeProps = {
  status: TaskStatus;
};

const statusStyles: Record<TaskStatus, string> = {
  "À faire": "bg-danger-soft text-danger",
  "En cours": "bg-warning-soft text-warning",
  Terminée: "bg-success-soft text-success",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex min-h-6 items-center rounded-full px-2.5 text-xs font-semibold ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
