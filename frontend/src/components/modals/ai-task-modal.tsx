"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AiSparkleIcon } from "@/components/ui/icons";

type GeneratedTask = {
  title: string;
  description: string;
  status: "TODO";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  dueDate: string | null;
};

type DraftTask = GeneratedTask & {
  id: string;
};

type PreviewResponse = {
  success: boolean;
  message: string;
  data?: { tasks: GeneratedTask[] };
};

type AiTaskModalProps = {
  projectId: string;
  onComplete: () => void;
};

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="size-4"
    >
      <path d="M7 3.5h6l.6 1.5H17v1.5H3V5h3.4L7 3.5Zm-2.5 4h11l-.6 9a1.5 1.5 0 0 1-1.5 1.4H6.6a1.5 1.5 0 0 1-1.5-1.4l-.6-9Z" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="size-4"
    >
      <path d="m13.9 2.6 3.5 3.5-9.8 9.8-4.3.8.8-4.3 9.8-9.8Zm1.1-1.1a1.5 1.5 0 0 1 2.1 0l1.4 1.4a1.5 1.5 0 0 1 0 2.1l-.6.6-3.5-3.5.6-.6Z" />
    </svg>
  );
}

export function AiTaskModal({ projectId, onComplete }: AiTaskModalProps) {
  type GenerationStatus = "idle" | "loading" | "success" | "error";

  const headingRef = useRef<HTMLHeadingElement>(null);
  const [prompt, setPrompt] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [drafts, setDrafts] = useState<DraftTask[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [generationStatus, setGenerationStatus] =
    useState<GenerationStatus>("idle");
  const [generationError, setGenerationError] = useState("");

  const router = useRouter();
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "error">(
    "idle",
  );
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (showPreview) headingRef.current?.focus();
  }, [showPreview]);

  async function handlePromptSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const submittedPrompt = prompt.trim();

    if (generationStatus === "loading") return;

    if (submittedPrompt.length < 10 || submittedPrompt.length > 2000) {
      setGenerationStatus("error");
      setGenerationError(
        "La consigne doit contenir entre 10 et 2 000 caractères.",
      );
      return;
    }

    setGenerationStatus("loading");
    setGenerationError("");

    try {
      const response = await fetch("/api/ai/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          prompt: submittedPrompt,
        }),
      });

      const result = (await response.json()) as PreviewResponse;
      const generatedTasks = result.data?.tasks;

      if (!response.ok || !result.success || !Array.isArray(generatedTasks)) {
        throw new Error(result.message || "La génération a échoué.");
      }

      const newDrafts: DraftTask[] = generatedTasks.map((task) => ({
        ...task,
        id: crypto.randomUUID(),
      }));

      setDrafts((current) => [...current, ...newDrafts]);
      setShowPreview(true);
      setGenerationStatus("success");
      setPrompt("");
    } catch (error) {
      setGenerationStatus("error");
      setGenerationError(
        error instanceof Error ? error.message : "Erreur de connexion.",
      );
    }
  }

  function startEditing(task: DraftTask) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
  }

  function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editTitle.trim() || !editDescription.trim()) return;

    setDrafts((current) =>
      current.map((task) =>
        task.id === editingId
          ? {
              ...task,
              title: editTitle.trim(),
              description: editDescription.trim(),
            }
          : task,
      ),
    );
    setEditingId(null);
  }

  async function handleConfirm() {
    const tasksToConfirm = drafts.map(
      ({ title, description, status, priority, dueDate }) => ({
        title,
        description,
        status,
        priority,
        dueDate,
      }),
    );

    if (
      saveStatus === "saving" ||
      tasksToConfirm.length === 0 ||
      tasksToConfirm.length > 20 ||
      editingId !== null
    ) {
      return;
    }

    setSaveStatus("saving");
    setSaveError("");

    try {
      const response = await fetch("/api/ai/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          tasks: tasksToConfirm,
        }),
      });

      const result = (await response.json().catch(() => null)) as {
        success: boolean;
        message?: string;
      } | null;

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message ||
            (response.status === 405
              ? "La route de confirmation n’accepte pas POST. Vérifiez que les serveurs Next et Express utilisent la dernière version du code."
              : `Enregistrement impossible (HTTP ${response.status}).`),
        );
      }
    } catch (error) {
      setSaveStatus("error");
      setSaveError(
        error instanceof Error ? error.message : "Erreur de connexion.",
      );
      return; // Important : conserver les brouillons.
    }

    onComplete();
    router.refresh();
  }

  return (
    <div
      className={
        showPreview ? "flex flex-col" : "flex min-h-[679px] flex-col pb-10"
      }
    >
      <h2
        ref={headingRef}
        tabIndex={-1}
        id="workspace-modal-title"
        className="flex items-center gap-2 font-heading text-2xl font-semibold leading-none text-ink"
      >
        <AiSparkleIcon
          aria-hidden="true"
          className="size-[21px] shrink-0 text-brand"
        />
        {showPreview ? "Vos tâches..." : "Créer une tâche"}
      </h2>

      {showPreview ? (
        <>
          <div
            className="mt-[43px] flex flex-col gap-6"
            aria-label="Aperçu des tâches générées"
          >
            {drafts.length === 0 ? (
              <p className="rounded-[10px] border border-line p-6 text-sm text-muted">
                Toutes les tâches d’exemple ont été retirées.
              </p>
            ) : (
              drafts.map((task) => (
                <article
                  key={task.id}
                  className="flex min-h-[146px] flex-col rounded-[10px] border border-line bg-surface px-6 py-[25px] sm:px-10"
                >
                  {editingId === task.id ? (
                    <form onSubmit={saveEdit} className="space-y-3">
                      <label
                        className="block text-sm text-ink"
                        htmlFor={`ai-task-title-${task.id}`}
                      >
                        Nom de la tâche
                      </label>
                      <input
                        id={`ai-task-title-${task.id}`}
                        autoFocus
                        required
                        value={editTitle}
                        onChange={(event) => setEditTitle(event.target.value)}
                        className="min-h-11 w-full rounded border border-line-strong px-3 text-sm"
                      />
                      <label
                        className="block text-sm text-ink"
                        htmlFor={`ai-task-description-${task.id}`}
                      >
                        Description
                      </label>
                      <textarea
                        id={`ai-task-description-${task.id}`}
                        required
                        value={editDescription}
                        onChange={(event) =>
                          setEditDescription(event.target.value)
                        }
                        className="min-h-20 w-full rounded border border-line-strong px-3 py-2 text-sm"
                      />
                      <div className="flex flex-wrap gap-3 text-sm">
                        <button
                          type="submit"
                          className="rounded-md bg-ink px-4 py-2 text-white hover:bg-black"
                        >
                          Enregistrer
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-md px-4 py-2 text-muted hover:bg-surface-muted"
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <h3 className="font-heading text-lg font-semibold leading-tight text-black">
                        {task.title}
                      </h3>
                      <p className="mt-[7px] text-sm leading-5 text-[#6b7280]">
                        {task.description}
                      </p>
                      <div className="mt-auto flex items-center gap-[15px] pt-5 text-xs leading-none text-[#6b7280]">
                        <button
                          type="button"
                          onClick={() =>
                            setDrafts((current) =>
                              current.filter((item) => item.id !== task.id),
                            )
                          }
                          aria-label={`Supprimer ${task.title}`}
                          className="inline-flex min-h-6 items-center gap-1 hover:text-danger"
                        >
                          <TrashIcon /> Supprimer
                        </button>
                        <span
                          aria-hidden="true"
                          className="h-[11px] w-px bg-line-strong"
                        />
                        <button
                          type="button"
                          onClick={() => startEditing(task)}
                          aria-label={`Modifier ${task.title}`}
                          className="inline-flex min-h-6 items-center gap-1 hover:text-ink"
                        >
                          <PencilIcon /> Modifier
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="mt-6 h-[50px] min-w-[181px] self-center rounded-[10px] bg-ink px-4 text-center text-base text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-muted"
            disabled={
              drafts.length === 0 ||
              drafts.length > 20 ||
              saveStatus === "saving" ||
              editingId !== null
            }
          >
            {saveStatus === "saving"
              ? "Ajout en cours…"
              : "+ Ajouter les tâches"}
          </button>

          {saveStatus === "error" && (
            <p role="alert" className="mt-3 text-center text-sm text-danger">
              {saveError}
            </p>
          )}
          <div className="-mx-6 mt-6 border-t border-line px-6 pt-6 sm:-mx-[52px] sm:px-[52px]">
            <PromptForm
              prompt={prompt}
              onPromptChange={setPrompt}
              onSubmit={handlePromptSubmit}
              projectId={projectId}
              generationStatus={generationStatus}
              generationError={generationError}
            />
          </div>
        </>
      ) : (
        <>
          <div className="flex-1" />
          <PromptForm
            prompt={prompt}
            generationStatus={generationStatus}
            generationError={generationError}
            onPromptChange={setPrompt}
            onSubmit={handlePromptSubmit}
            projectId={projectId}
          />
        </>
      )}
    </div>
  );
}

type PromptFormProps = {
  prompt: string;
  onPromptChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  projectId: string;
  generationStatus: "idle" | "loading" | "success" | "error";
  generationError: string | null;
};

function PromptForm({
  prompt,
  generationStatus,
  generationError,
  onPromptChange,
  onSubmit,
  projectId,
}: PromptFormProps) {
  const promptLength = prompt.trim().length;
  const isLoading = generationStatus === "loading";
  const canSubmit = promptLength >= 10 && promptLength <= 2000 && !isLoading;
  return (
    <div>
      <form
        onSubmit={onSubmit}
        className="flex h-[60px] items-center gap-3 rounded-full bg-canvas px-5 sm:px-8"
      >
        <label htmlFor={`ai-task-prompt-${projectId}`} className="sr-only">
          Décrivez les tâches que vous souhaitez ajouter
        </label>
        <input
          id={`ai-task-prompt-${projectId}`}
          data-modal-initial-focus
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          maxLength={2000}
          disabled={isLoading}
          aria-describedby="ai-prompt-help"
          placeholder="Décrivez les tâches que vous souhaitez ajouter..."
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong"
        />
        <button
          type="submit"
          disabled={!canSubmit}
          aria-label="Afficher l’aperçu des tâches"
          className="group grid size-8 shrink-0 place-items-center rounded-full disabled:cursor-not-allowed"
        >
          <span className="grid size-6 place-items-center rounded-full bg-[#d3590b] text-white transition-colors group-hover:bg-brand-strong">
            <AiSparkleIcon aria-hidden="true" className="size-3" />
          </span>
        </button>
      </form>
      <p id="ai-prompt-help" className="sr-only">
        Saisissez entre 10 et 2 000 caractères.
      </p>
      {isLoading && (
        <p role="status" className="mt-2 text-sm text-muted">
          Génération des tâches en cours…
        </p>
      )}
      {generationStatus === "error" && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {generationError}
        </p>
      )}
    </div>
  );
}
