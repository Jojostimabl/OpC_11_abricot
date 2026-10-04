import Link from "next/link";
import { UsersIcon } from "@/components/ui/icons";
import type { Project } from "@/data/demo";

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const progress =
    project.totalTasks > 0
      ? Math.round((project.completedTasks / project.totalTasks) * 100)
      : 0;
  const [owner, ...contributors] = project.members;

  return (
    <article className="relative flex min-h-[351px] flex-col rounded-[10px] border border-line bg-surface px-[34px] py-[30px] transition-colors hover:border-line-strong">
      <div>
        <h2 className="font-heading text-lg font-semibold text-ink">
          <Link
            href={`/projects/${project.id}`}
            className="rounded-sm after:absolute after:inset-0"
          >
            {project.name}
          </Link>
        </h2>
        <p className="mt-2 line-clamp-3 text-sm leading-[1.15] text-muted">
          {project.description}
        </p>
      </div>

      <div className="mt-14">
        <div className="flex items-center justify-between text-sm text-muted">
          <span>Progression</span>
          <span className="text-ink">{progress}%</span>
        </div>
        <div
          role="progressbar"
          aria-label={`Progression du projet ${project.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mt-4 h-[7px] overflow-hidden rounded-full bg-line"
        >
          <div
            aria-hidden="true"
            className="h-full rounded-full bg-brand"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-muted">
          {project.completedTasks}/{project.totalTasks} tâches terminées
        </p>
      </div>

      <div className="mt-auto pt-8">
        <div className="flex items-center gap-2 text-sm text-muted">
          <UsersIcon className="size-3" />
          Équipe ({project.members.length})
        </div>
        <div className="mt-4 flex items-center gap-1">
          {owner ? (
            <span
              role="img"
              aria-label={`Propriétaire : ${owner.name}`}
              className="grid size-[27px] place-items-center rounded-full bg-brand-soft text-xs text-[#0f0f0f]"
            >
              {owner.initials}
            </span>
          ) : null}
          <span className="rounded-full bg-brand-soft px-4 py-1 text-sm text-brand-strong">
            {project.role}
          </span>
          <span className="ml-1 flex -space-x-2">
            {contributors.map((member) => (
              <span
                key={member.id ?? `${member.email}-${member.initials}`}
                role="img"
                aria-label={member.name}
                className="grid size-[27px] place-items-center rounded-full border border-white bg-line text-xs text-[#0f0f0f]"
              >
                {member.initials}
              </span>
            ))}
          </span>
        </div>
      </div>
    </article>
  );
}
