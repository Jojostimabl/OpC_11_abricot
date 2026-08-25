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
import { CloseIcon } from "@/components/ui/icons";
import type { Project, Task } from "@/data/demo";

export type ModalRequest =
  | { kind: "project-create" }
  | { kind: "project-edit"; project: Project }
  | { kind: "task-create"; projectId: string }
  | { kind: "task-edit"; task: Task };

type ModalContextValue = {
  openModal: (request: ModalRequest) => void;
  closeModal: () => void;
};

const ModalContext = createContext<ModalContextValue | null>(null);

type ModalProviderProps = {
  children: ReactNode;
};

function getModalTitle(modal: ModalRequest) {
  switch (modal.kind) {
    case "project-create":
      return "Créer un projet";
    case "project-edit":
      return "Modifier un projet";
    case "task-create":
      return "Créer une tâche";
    case "task-edit":
      return "Modifier une tâche";
  }
}

function getModalKey(modal: ModalRequest) {
  switch (modal.kind) {
    case "project-edit":
      return `${modal.kind}-${modal.project.id}`;
    case "task-create":
      return `${modal.kind}-${modal.projectId}`;
    case "task-edit":
      return `${modal.kind}-${modal.task.id}`;
    default:
      return modal.kind;
  }
}

export function ModalProvider({ children }: ModalProviderProps) {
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
        aria-labelledby="workspace-modal-title"
        onCancel={(event) => {
          event.preventDefault();
          closeModal();
        }}
        onClose={closeModal}
        onClick={handleBackdropClick}
        className="modal-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-xl border-0 bg-transparent p-0 text-ink backdrop:bg-ink/55 sm:w-full"
      >
        {modal ? (
          <section className="modal-panel rounded-xl bg-surface px-5 py-6 sm:px-10 sm:py-9">
            <div className="flex items-start justify-between gap-6">
              <h2
                id="workspace-modal-title"
                className="text-xl font-semibold tracking-tight text-ink"
              >
                {getModalTitle(modal)}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Fermer la fenêtre"
                className="grid size-11 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-ink"
              >
                <CloseIcon className="size-5" />
              </button>
            </div>

            <div className="mt-7" key={getModalKey(modal)}>
              {modal.kind === "project-create" ? (
                <ProjectModalForm onComplete={closeModal} />
              ) : null}
              {modal.kind === "project-edit" ? (
                <ProjectModalForm
                  project={modal.project}
                  onComplete={closeModal}
                />
              ) : null}
              {modal.kind === "task-create" ? (
                <TaskModalForm onComplete={closeModal} />
              ) : null}
              {modal.kind === "task-edit" ? (
                <TaskModalForm task={modal.task} onComplete={closeModal} />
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
