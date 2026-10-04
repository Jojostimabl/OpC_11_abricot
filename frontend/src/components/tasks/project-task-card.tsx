"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useModal } from "@/components/modals/modal-provider";
import { CalendarIcon, ChevronDownIcon, MoreIcon } from "@/components/ui/icons";
import { MemberChip } from "@/components/ui/member-chip";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Member, Task } from "@/data/demo";

type ProjectTaskCardProps = {
  task: Task;
  members: Member[];
};

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  author: { name: string | null; email: string };
};

export function ProjectTaskCard({ task, members }: ProjectTaskCardProps) {
  const router = useRouter();
  const { openModal } = useModal();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [commentError, setCommentError] = useState("");
  const commentsId = `${task.id}-comments`;
  const commentsPath = `/api/projects/${encodeURIComponent(task.projectId)}/tasks/${encodeURIComponent(task.id)}/comments`;

  async function loadComments() {
    setIsLoading(true);
    setCommentError("");
    try {
      const response = await fetch(commentsPath);
      const result = await response.json();
      if (!response.ok || !result.success || !Array.isArray(result.data?.comments)) {
        throw new Error(result.message ?? "Impossible de charger les commentaires.");
      }
      setComments(result.data.comments);
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : "Impossible de charger les commentaires.");
    } finally {
      setIsLoading(false);
    }
  }

  async function addComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim() || isSending) return;
    setIsSending(true);
    setCommentError("");
    try {
      const response = await fetch(commentsPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim() }),
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.comment) {
        throw new Error(result.message ?? "Impossible d’ajouter le commentaire.");
      }
      setComments((current) => [...(current ?? []), result.data.comment]);
      setContent("");
      router.refresh();
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : "Impossible d’ajouter le commentaire.");
    } finally {
      setIsSending(false);
    }
  }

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
          onClick={() => openModal({ kind: "task-edit", task, members })}
          aria-label={`Modifier la tâche ${task.title}`}
          className="grid size-[57px] shrink-0 place-items-center rounded-[10px] border border-line text-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <MoreIcon className="size-5" />
        </button>
      </div>

      <div className="mt-6 grid gap-3 text-sm text-muted">
        <span className="inline-flex items-center gap-1">
          Échéance : <CalendarIcon className="size-4" />
          <strong className="font-normal text-ink">{task.dueDate}</strong>
        </span>
        <span className="inline-flex flex-wrap items-center gap-2">
          Assignée à :
          {task.assignees.map((member) => (
            <MemberChip
              key={member.id ?? `${member.email}-${member.initials}`}
              member={member}
              showName
            />
          ))}
        </span>
      </div>

      <button
        type="button"
        aria-expanded={commentsOpen}
        aria-controls={commentsId}
        onClick={() => {
          setCommentsOpen((open) => !open);
          if (!commentsOpen && comments === null) void loadComments();
        }}
        className="mt-6 flex w-full items-center justify-between border-t border-line pt-5 text-sm text-ink"
      >
        Commentaires ({comments?.length ?? task.comments})
        <ChevronDownIcon
          className={`size-4 transition-transform ${commentsOpen ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={commentsId}
        hidden={!commentsOpen}
        className="mt-4 rounded-lg bg-surface-muted p-4 text-sm text-muted"
      >
        {isLoading ? <p role="status">Chargement des commentaires…</p> : null}
        {comments && comments.length === 0 ? <p>Aucun commentaire pour cette tâche.</p> : null}
        {comments?.map((comment) => (
          <article key={comment.id} className="border-b border-line py-3 last:border-0">
            <p className="font-semibold text-ink">{comment.author.name || comment.author.email}</p>
            <p className="mt-1 whitespace-pre-wrap break-words">{comment.content}</p>
            <time className="mt-1 block" dateTime={comment.createdAt}>
              {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" }).format(new Date(comment.createdAt))}
            </time>
          </article>
        ))}
        {commentError ? (
          <p role="alert" className="mt-2 text-danger">{commentError}</p>
        ) : null}
        {comments === null && !isLoading ? (
          <button type="button" onClick={loadComments} className="mt-2 text-brand-strong underline">
            Réessayer
          </button>
        ) : null}
        {comments ? (
          <form onSubmit={addComment} className="mt-4 flex flex-col gap-3">
            <label htmlFor={`${task.id}-new-comment`} className="font-semibold text-ink">
              Ajouter un commentaire
            </label>
            <textarea
              id={`${task.id}-new-comment`}
              name="content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              maxLength={2000}
              rows={3}
              className="w-full rounded-lg border border-line-strong bg-surface p-3 text-ink"
            />
            <button type="submit" disabled={isSending || !content.trim()} className="min-h-11 self-start rounded-lg bg-ink px-4 text-white disabled:opacity-60">
              {isSending ? "Envoi…" : "Publier le commentaire"}
            </button>
          </form>
        ) : null}
      </div>
    </article>
  );
}
