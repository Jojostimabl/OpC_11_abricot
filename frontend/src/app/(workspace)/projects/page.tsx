import type { Metadata } from "next";
import { ModalTrigger } from "@/components/modals/modal-trigger";
import { ProjectCard } from "@/components/projects/project-card";
import { PageHeading } from "@/components/ui/page-heading";
import { projects } from "@/data/demo";

export const metadata: Metadata = {
  title: "Mes projets | Abricot",
};

export default function ProjectsPage() {
  return (
    <div>
      <PageHeading
        title="Mes projets"
        description="Gérez les projets auxquels vous avez accès et retrouvez leur progression."
        action={
          <ModalTrigger
            modal={{ kind: "project-create" }}
            label="+ Créer un projet"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-black"
          />
        }
      />

      <section aria-label="Liste des projets" className="mt-9">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </div>
  );
}
