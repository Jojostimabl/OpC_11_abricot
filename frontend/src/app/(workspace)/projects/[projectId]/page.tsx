import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ModalTrigger } from "@/components/modals/modal-trigger";
import { ProjectTaskCard } from "@/components/tasks/project-task-card";
import { ArrowLeftIcon, CalendarIcon, ListIcon } from "@/components/ui/icons";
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

  if (!project) notFound();

  const projectTasks = getProjectTasks(projectId);

  return (
    <div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-4">
          <Link
            href="/projects"
            aria-label="Retour aux projets"
            className="grid size-[57px] shrink-0 place-items-center rounded-[10px] border border-line bg-surface text-ink transition-colors hover:bg-surface-muted"
          >
            <ArrowLeftIcon className="size-5" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="font-heading text-2xl font-semibold text-ink">
                {project.name}
              </h1>
              <ModalTrigger
                modal={{ kind: "project-edit", project }}
                label="Modifier"
                className="inline-flex min-h-7 items-center text-sm text-brand-strong underline underline-offset-4"
              />
            </div>
            <p className="mt-3.5 max-w-3xl text-lg leading-none text-muted">
              {project.description}
            </p>
          </div>
        </div>

        <ModalTrigger
          modal={{ kind: "task-create", projectId: project.id }}
          label="Créer une tâche"
          className="inline-flex h-[50px] min-w-[141px] items-center justify-center rounded-[10px] bg-ink px-5 text-base text-white hover:bg-black"
        />
      </div>

      <section
        aria-labelledby="contributors-title"
        className="mt-[66px] flex flex-col gap-4 rounded-[10px] bg-surface-muted px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-[50px]"
      >
        <div className="flex items-center gap-2">
          <h2
            id="contributors-title"
            className="font-heading text-lg font-semibold text-ink"
          >
            Contributeurs
          </h2>
          <span className="text-base text-muted">
            {project.members.length} personnes
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {project.members.map((member, index) => (
            <span
              key={member.initials}
              className={index === 0 ? "text-brand-strong" : undefined}
            >
              <MemberChip member={member} showName />
            </span>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="project-tasks-title"
        className="mt-6 rounded-[10px] border border-line bg-surface p-5 sm:px-10 sm:py-8 lg:px-[59px] lg:py-10"
      >
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <h2
              id="project-tasks-title"
              className="font-heading text-lg font-semibold text-ink"
            >
              Tâches
            </h2>
            <p className="mt-2 text-base text-muted">Par ordre de priorité</p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center xl:flex-nowrap">
            <span className="inline-flex h-[45px] items-center gap-3.5 rounded-lg bg-brand-soft px-4 text-sm text-brand-strong">
              <ListIcon className="size-4" /> Liste
            </span>
            <button
              type="button"
              className="inline-flex h-[45px] items-center gap-3.5 rounded-lg bg-surface px-4 text-sm text-brand-strong hover:bg-brand-soft"
            >
              <CalendarIcon className="size-4" /> Calendrier
            </button>
            <label className="sr-only" htmlFor="task-status">
              Filtrer par statut
            </label>
            <select
              id="task-status"
              className="h-[53px] min-w-[152px] rounded-lg border border-line bg-surface px-4 text-sm text-muted hover:border-line-strong"
              defaultValue="all"
            >
              <option value="all">Statut</option>
              <option value="todo">À faire</option>
              <option value="doing">En cours</option>
              <option value="done">Terminée</option>
            </select>
            <SearchField
              label="Rechercher dans les tâches du projet"
              placeholder="Rechercher une tâche"
              className="sm:w-[283px]"
            />
          </div>
        </div>

        <div className="mt-10 grid gap-4 px-0 sm:px-5 lg:px-10">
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
