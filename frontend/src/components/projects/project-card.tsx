import Link from "next/link";
import { MemberChip } from "@/components/ui/member-chip";
import { UsersIcon } from "@/components/ui/icons";
import type { Project } from "@/data/demo";

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const progress = Math.round(
    (project.completedTasks / project.totalTasks) * 100,
  );

  return (
    <article className="relative flex min-h-72 flex-col rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong">
      <div className="flex-1">
        <h2 className="text-base font-semibold text-ink">
          <Link
            href={`/projects/${project.id}`}
            className="rounded-sm after:absolute after:inset-0"
          >
            {project.name}
          </Link>
        </h2>
        <p className="mt-2 line-clamp-3 text-sm leading-5 text-muted">
          {project.description}
        </p>
      </div>

      <div className="mt-7">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>Progression</span>
          <span className="font-medium text-ink">{progress} %</span>
        </div>
        <div
          role="progressbar"
          aria-label={`Progression du projet ${project.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
        >
          <div
            aria-hidden="true"
            className="h-full rounded-full bg-brand"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted">
          {project.completedTasks}/{project.totalTasks} tâches terminées
        </p>
      </div>

      <div className="mt-6 border-t border-line pt-4">
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <UsersIcon className="size-4" />
          Équipe ({project.members.length})
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {project.members.map((member) => (
            <MemberChip key={member.initials} member={member} />
          ))}
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-strong">
            {project.role}
          </span>
        </div>
      </div>
    </article>
  );
}
