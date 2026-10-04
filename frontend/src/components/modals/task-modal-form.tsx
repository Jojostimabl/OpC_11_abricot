"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MultiSelectField } from "@/components/ui/multi-select-field";
import { assertApiSuccess } from "@/lib/api/client-response";
import type { Member, Task, TaskStatus } from "@/data/demo";

type TaskModalFormProps = {
  task?: Task;
  projectId?: string;
  members: Member[];
  onComplete: () => void;
};

const statuses: TaskStatus[] = ["À faire", "En cours", "Terminée", "Annulée"];

const statusStyles: Record<TaskStatus, string> = {
  "À faire": "bg-danger-soft text-danger",
  "En cours": "bg-warning-soft text-warning",
  Terminée: "bg-success-soft text-success",
  Annulée: "bg-surface-muted text-muted",
};

const inputClassName =
  "mt-[7px] h-[53px] w-full rounded-[4px] border border-line-strong bg-surface px-[17px] text-sm text-ink placeholder:text-muted hover:border-brand-strong";

const apiStatus: Record<TaskStatus, string> = {
  "À faire": "TODO",
  "En cours": "IN_PROGRESS",
  Terminée: "DONE",
  Annulée: "CANCELLED",
};

export function TaskModalForm({
  task,
  projectId,
  members,
  onComplete,
}: TaskModalFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDateISO ?? "");
  const [assignees, setAssignees] = useState(
    task?.assignees.flatMap((member) => (member.id ? [member.id] : [])) ?? [],
  );
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "À faire");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isEditing = Boolean(task);
  const canSubmit =
    title.trim().length >= 2 &&
    (isEditing || description.trim().length > 0) &&
    (isEditing || dueDate.length > 0) &&
    !isSaving;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit) return;

    const targetProjectId = task?.projectId ?? projectId;
    if (!targetProjectId) {
      setError("Projet introuvable.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const path = `/api/projects/${encodeURIComponent(targetProjectId)}/tasks${task ? `/${encodeURIComponent(task.id)}` : ""}`;
      const response = await fetch(path, {
        method: task ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          dueDate: dueDate || null,
          status: apiStatus[status],
          assigneeIds: assignees,
        }),
      });

      await assertApiSuccess(response);
      onComplete();
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Enregistrement impossible.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!task || !window.confirm(`Supprimer définitivement la tâche « ${task.title} » ?`)) return;

    setIsSaving(true);
    setError(null);
    try {
      await assertApiSuccess(
        await fetch(
          `/api/projects/${encodeURIComponent(task.projectId)}/tasks/${encodeURIComponent(task.id)}`,
          { method: "DELETE" },
        ),
      );
      onComplete();
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Suppression impossible.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label
          htmlFor="modal-task-title"
          className="text-sm font-normal text-black"
        >
          Titre<span aria-hidden="true">*</span>
        </label>
        <input
          id="modal-task-title"
          name="title"
          autoComplete="off"
          required
          maxLength={200}
          data-modal-initial-focus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="mt-6">
        <label
          htmlFor="modal-task-description"
          className="text-sm font-normal text-black"
        >
          Description{!isEditing ? <span aria-hidden="true">*</span> : null}
        </label>
        <textarea
          id="modal-task-description"
          name="description"
          autoComplete="off"
          required={!isEditing}
          maxLength={1000}
          rows={1}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="mt-6">
        <label
          htmlFor="modal-task-due-date"
          className="text-sm font-normal text-black"
        >
          Échéance{!isEditing ? <span aria-hidden="true">*</span> : null}
        </label>
        <input
          id="modal-task-due-date"
          name="dueDate"
          type="date"
          required={!isEditing}
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="mt-6">
        <MultiSelectField
          id="task-assignees"
          label="Assignée à"
          members={members}
          selected={assignees}
          onChange={setAssignees}
          placeholder="Choisir un ou plusieurs collaborateurs"
        />
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-normal text-black">Statut :</legend>
        <div className="mt-4 flex flex-wrap gap-2">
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
                className={`inline-flex h-[25px] items-center rounded-full px-4 text-sm font-normal ring-offset-2 peer-focus-visible:ring-3 peer-focus-visible:ring-focus peer-checked:ring-1 peer-checked:ring-current ${statusStyles[option]}`}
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
        className="mt-14 h-[50px] min-w-[181px] rounded-[10px] bg-ink px-6 text-base font-normal text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-line disabled:text-line-strong"
      >
        {isSaving
          ? "Enregistrement…"
          : isEditing
            ? "Enregistrer"
            : "+ Ajouter une tâche"}
      </button>
      {task ? (
        <button
          type="button"
          onClick={handleDelete}
          disabled={isSaving}
          className="mt-4 block min-h-11 rounded-[10px] border border-danger px-5 text-sm text-danger hover:bg-danger-soft disabled:opacity-60"
        >
          Supprimer la tâche
        </button>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </form>
  );
}
