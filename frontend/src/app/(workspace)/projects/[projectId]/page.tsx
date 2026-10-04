import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ModalTrigger } from "@/components/modals/modal-trigger";
import { ProjectTaskSection } from "@/components/tasks/project-task-section";
import { ArrowLeftIcon, AiSparkleIcon } from "@/components/ui/icons";
import { MemberChip } from "@/components/ui/member-chip";
import { getUserProject, getUserProjectTasks } from "@/lib/api/project-data";
import { requireCurrentUser } from "@/lib/auth/session";

type ProjectPageProps = {
  params: Promise<{ projectId: string }>;
};

export const metadata: Metadata = {
  title: "Projet | Abricot",
};

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { projectId } = await params;
  const user = await requireCurrentUser();
  const project = await getUserProject(projectId, user);

  if (!project) notFound();

  const projectTasks = await getUserProjectTasks(projectId, project.name);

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
              {project.userRole === "ADMIN" ? (
                <ModalTrigger
                  modal={{ kind: "project-edit", project }}
                  label="Modifier"
                  className="inline-flex min-h-7 items-center text-sm text-brand-strong underline underline-offset-4"
                />
              ) : null}
            </div>
            <p className="mt-3.5 max-w-3xl text-lg leading-none text-muted">
              {project.description}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <ModalTrigger
            modal={{
              kind: "task-create",
              projectId: project.id,
              members: project.members,
            }}
            label="Créer une tâche"
            className="inline-flex h-[50px] min-w-[141px] items-center justify-center rounded-[10px] bg-ink px-5 text-base text-white hover:bg-black"
          />
          <ModalTrigger
            modal={{ kind: "task-ai", projectId: project.id }}
            label={
              <>
                <AiSparkleIcon className="size-5" /> IA
              </>
            }
            ariaLabel="Créer des tâches avec l’IA"
            className="inline-flex h-[50px] min-w-[94px] items-center justify-center gap-2 rounded-[10px] bg-brand-strong px-4 text-base text-white hover:bg-[#913900]"
          />
        </div>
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
              key={member.id ?? `${member.email}-${member.initials}`}
              className={index === 0 ? "text-brand-strong" : undefined}
            >
              <MemberChip member={member} showName />
            </span>
          ))}
        </div>
      </section>

      <ProjectTaskSection tasks={projectTasks} members={project.members} />
    </div>
  );
}
