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
        description="Gérez vos projets"
        action={
          <ModalTrigger
            modal={{ kind: "project-create" }}
            label="+ Créer un projet"
            className="inline-flex h-[50px] min-w-[181px] items-center justify-center rounded-[10px] bg-ink px-6 text-base text-white transition-colors hover:bg-black"
          />
        }
      />

      <section aria-label="Liste des projets" className="mt-[64px]">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </div>
  );
}
