"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ProjectModalForm } from "@/components/modals/project-modal-form";
import { TaskModalForm } from "@/components/modals/task-modal-form";
import { AiTaskModal } from "@/components/modals/ai-task-modal";
import { CloseIcon } from "@/components/ui/icons";
import type { Member, Project, Task } from "@/data/demo";

export type ModalRequest =
  | { kind: "project-create" }
  | { kind: "project-edit"; project: Project }
  | { kind: "task-create"; projectId: string; members: Member[] }
  | { kind: "task-ai"; projectId: string }
  | { kind: "task-edit"; task: Task; members: Member[] };

type ModalContextValue = {
  openModal: (request: ModalRequest) => void;
  closeModal: () => void;
};

const ModalContext = createContext<ModalContextValue | null>(null);

type ModalProviderProps = {
  children: ReactNode;
  currentUserId: string;
};

function getModalTitle(modal: ModalRequest) {
  switch (modal.kind) {
    case "project-create":
      return "Créer un projet";
    case "project-edit":
      return "Modifier un projet";
    case "task-create":
      return "Créer une tâche";
    case "task-ai":
      return "Créer une tâche avec l’IA";
    case "task-edit":
      return "Modifier une tâche";
  }
}

function getModalKey(modal: ModalRequest) {
  switch (modal.kind) {
    case "project-edit":
      return `${modal.kind}-${modal.project.id}`;
    case "task-create":
    case "task-ai":
      return `${modal.kind}-${modal.projectId}`;
    case "task-edit":
      return `${modal.kind}-${modal.task.id}`;
    default:
      return modal.kind;
  }
}

export function ModalProvider({ children, currentUserId }: ModalProviderProps) {
  const [modal, setModal] = useState<ModalRequest | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openModal = useCallback((request: ModalRequest) => {
    setModal(request);
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (modal && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-modal-initial-focus]")?.focus();
    }

    if (!modal && dialog.open) {
      dialog.close();
    }
  }, [modal]);

  const contextValue = useMemo(
    () => ({ openModal, closeModal }),
    [openModal, closeModal],
  );

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      closeModal();
    }
  }

  return (
    <ModalContext.Provider value={contextValue}>
      {children}
      <dialog
        ref={dialogRef}
        aria-label={modal ? undefined : "Fenêtre de dialogue"}
        aria-labelledby={modal ? "workspace-modal-title" : undefined}
        onCancel={(event) => {
          event.preventDefault();
          closeModal();
        }}
        onClose={closeModal}
        onClick={handleBackdropClick}
        className="modal-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[598px] overscroll-contain overflow-y-auto rounded-[10px] border-0 bg-transparent p-0 text-ink backdrop:bg-ink/55 sm:w-full"
      >
        {modal ? (
          <section
            className={`modal-panel relative rounded-[10px] bg-surface ${
              modal.kind === "task-ai"
                ? "min-h-[797px] px-6 pb-[39px] pt-[79px] sm:px-[52px]"
                : `px-6 py-16 sm:px-[73px] sm:py-[79px] ${
                    modal.kind.startsWith("task")
                      ? "min-h-[799px]"
                      : "min-h-[616px]"
                  }`
            }`}
          >
            {modal.kind !== "task-ai" ? (
              <div className="flex items-start justify-between gap-6">
                <h2
                  id="workspace-modal-title"
                  className="font-heading text-2xl font-semibold text-ink"
                >
                  {getModalTitle(modal)}
                </h2>
              </div>
            ) : null}
            <button
              type="button"
              onClick={closeModal}
              aria-label="Fermer la fenêtre"
              className={`absolute top-6 right-6 grid size-10 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-ink sm:top-[23px] ${modal.kind === "task-ai" ? "sm:right-[26px]" : "sm:right-[24px]"}`}
            >
              <CloseIcon
                className={modal.kind === "task-ai" ? "size-4" : "size-5"}
              />
            </button>

            <div
              className={modal.kind === "task-ai" ? "" : "mt-10"}
              key={getModalKey(modal)}
            >
              {modal.kind === "project-create" ? (
                <ProjectModalForm
                  currentUserId={currentUserId}
                  onComplete={closeModal}
                />
              ) : null}
              {modal.kind === "project-edit" ? (
                <ProjectModalForm
                  project={modal.project}
                  currentUserId={currentUserId}
                  onComplete={closeModal}
                />
              ) : null}
              {modal.kind === "task-create" ? (
                <TaskModalForm
                  projectId={modal.projectId}
                  members={modal.members}
                  onComplete={closeModal}
                />
              ) : null}
              {modal.kind === "task-ai" ? (
                <AiTaskModal
                  projectId={modal.projectId}
                  onComplete={closeModal}
                />
              ) : null}
              {modal.kind === "task-edit" ? (
                <TaskModalForm
                  task={modal.task}
                  members={modal.members}
                  onComplete={closeModal}
                />
              ) : null}
            </div>
          </section>
        ) : null}
      </dialog>
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);

  if (!context) {
    throw new Error("useModal doit être utilisé dans ModalProvider");
  }

  return context;
}
