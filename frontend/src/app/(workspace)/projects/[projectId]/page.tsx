import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ModalTrigger } from "@/components/modals/modal-trigger";
import { ProjectTaskCard } from "@/components/tasks/project-task-card";
import {
  ArrowLeftIcon,
  CalendarIcon,
  ListIcon,
  SparklesIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { MemberChip } from "@/components/ui/member-chip";
import { SearchField } from "@/components/ui/search-field";
import { getProject, getProjectTasks, projects } from "@/data/demo";

type ProjectPageProps = {
  params: Promise<{ projectId: string }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({ projectId: project.id }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { projectId } = await params;
  const project = getProject(projectId);

  return {
    title: project
      ? `${project.name} | Abricot`
      : "Projet introuvable | Abricot",
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    notFound();
  }

  const projectTasks = getProjectTasks(projectId);

  return (
    <div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href="/projects"
            aria-label="Retour aux projets"
            className="grid size-11 shrink-0 place-items-center rounded-lg border border-line bg-surface text-ink transition-colors hover:bg-surface-muted"
          >
            <ArrowLeftIcon className="size-5" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="text-2xl font-semibold tracking-tight text-ink">
                {project.name}
              </h1>
              <ModalTrigger
                modal={{ kind: "project-edit", project }}
                label="Modifier"
                className="inline-flex min-h-7 items-center rounded-sm text-sm font-medium text-brand-strong underline underline-offset-4"
              />
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              {project.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 sm:pl-14 lg:pl-0">
          <ModalTrigger
            modal={{ kind: "task-create", projectId: project.id }}
            label="Créer une tâche"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-black"
          />
          <Link
            href={`/projects/${project.id}/tasks/new?mode=ai`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-strong"
          >
            <SparklesIcon className="size-5" />
            IA
          </Link>
        </div>
      </div>

      <section
        aria-labelledby="contributors-title"
        className="mt-8 flex flex-col gap-4 rounded-xl bg-surface-muted px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-2">
          <UsersIcon className="size-5 text-muted" />
          <h2 id="contributors-title" className="font-semibold text-ink">
            Contributeurs
          </h2>
          <span className="text-sm text-muted">
            {project.members.length} personnes
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {project.members.map((member) => (
            <MemberChip key={member.initials} member={member} showName />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="project-tasks-title"
        className="mt-5 rounded-xl border border-line bg-surface p-4 sm:p-6 lg:p-8"
      >
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 id="project-tasks-title" className="font-semibold text-ink">
              Tâches
            </h2>
            <p className="mt-1 text-sm text-muted">Par ordre de priorité</p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-soft px-4 text-sm font-medium text-brand-strong">
              <ListIcon className="size-4" />
              Liste
            </span>
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm text-muted hover:border-line-strong hover:text-ink"
            >
              <CalendarIcon className="size-4" />
              Calendrier
            </button>
            <label className="sr-only" htmlFor="task-status">
              Filtrer par statut
            </label>
            <select
              id="task-status"
              className="min-h-11 rounded-lg border border-line bg-surface px-4 text-sm text-muted hover:border-line-strong"
              defaultValue="all"
            >
              <option value="all">Tous les statuts</option>
              <option value="todo">À faire</option>
              <option value="doing">En cours</option>
              <option value="done">Terminée</option>
            </select>
            <SearchField
              label="Rechercher dans les tâches du projet"
              placeholder="Rechercher une tâche"
            />
          </div>
        </div>

        <div className="mt-7 grid gap-3">
          {projectTasks.length > 0 ? (
            projectTasks.map((task) => (
              <ProjectTaskCard key={task.id} task={task} />
            ))
          ) : (
            <p className="rounded-lg bg-surface-muted p-6 text-sm text-muted">
              Aucune tâche n’est encore associée à ce projet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
