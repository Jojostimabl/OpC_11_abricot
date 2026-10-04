import type { Metadata } from "next";
import { ModalTrigger } from "@/components/modals/modal-trigger";
import { ProjectCard } from "@/components/projects/project-card";
import { PageHeading } from "@/components/ui/page-heading";
import { getUserProjects } from "@/lib/api/project-data";
import { requireCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Mes projets | Abricot",
};

export default async function ProjectsPage() {
  const user = await requireCurrentUser();
  const projects = await getUserProjects(user);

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
          {projects.length > 0 ? (
            projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))
          ) : (
            <p className="rounded-[10px] border border-line bg-surface p-8 text-sm text-muted sm:col-span-2 lg:col-span-3">
              Vous n’avez encore aucun projet. Créez-en un pour commencer.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
