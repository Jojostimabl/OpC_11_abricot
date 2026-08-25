"use client";

import { useState, type FormEvent } from "react";
import { MultiSelectField } from "@/components/ui/multi-select-field";
import { members, type Task, type TaskStatus } from "@/data/demo";

type TaskModalFormProps = {
  task?: Task;
  onComplete: () => void;
};

const statuses: TaskStatus[] = ["À faire", "En cours", "Terminée"];

const statusStyles: Record<TaskStatus, string> = {
  "À faire": "bg-danger-soft text-danger",
  "En cours": "bg-warning-soft text-warning",
  Terminée: "bg-success-soft text-success",
};

const inputClassName =
  "mt-2 min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted hover:border-line-strong";

export function TaskModalForm({ task, onComplete }: TaskModalFormProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDateISO ?? "");
  const [assignees, setAssignees] = useState(
    task?.assignees.map((member) => member.initials) ?? [],
  );
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "À faire");
  const isEditing = Boolean(task);
  const canSubmit =
    title.trim().length > 0 &&
    description.trim().length > 0 &&
    dueDate.length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (canSubmit) {
      onComplete();
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label
          htmlFor="modal-task-title"
          className="text-sm font-semibold text-ink"
        >
          Titre<span aria-hidden="true">*</span>
        </label>
        <input
          id="modal-task-title"
          name="title"
          required
          data-modal-initial-focus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="mt-5">
        <label
          htmlFor="modal-task-description"
          className="text-sm font-semibold text-ink"
        >
          Description<span aria-hidden="true">*</span>
        </label>
        <textarea
          id="modal-task-description"
          name="description"
          required
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="mt-5">
        <label
          htmlFor="modal-task-due-date"
          className="text-sm font-semibold text-ink"
        >
          Échéance<span aria-hidden="true">*</span>
        </label>
        <input
          id="modal-task-due-date"
          name="dueDate"
          type="date"
          required
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="mt-5">
        <MultiSelectField
          id="task-assignees"
          label="Assignée à"
          members={members}
          selected={assignees}
          onChange={setAssignees}
          placeholder="Choisir un ou plusieurs collaborateurs"
        />
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold text-ink">Statut</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {statuses.map((option) => (
            <label key={option} className="cursor-pointer rounded-full">
              <input
                type="radio"
                name="status"
                value={option}
                checked={status === option}
                onChange={() => setStatus(option)}
                className="peer sr-only"
              />
              <span
                className={`inline-flex min-h-7 items-center rounded-full px-3 text-xs font-semibold ring-offset-2 peer-focus-visible:ring-3 peer-focus-visible:ring-focus peer-checked:ring-1 peer-checked:ring-current ${statusStyles[option]}`}
              >
                {option}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-8 min-h-11 min-w-36 rounded-lg bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
      >
        {isEditing ? "Enregistrer" : "+ Ajouter une tâche"}
      </button>
    </form>
  );
}
