import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/projects/project-form";
import { PageHeading } from "@/components/ui/page-heading";
import { getProject, projects } from "@/data/demo";

type EditProjectPageProps = {
  params: Promise<{ projectId: string }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({ projectId: project.id }));
}

export async function generateMetadata({
  params,
}: EditProjectPageProps): Promise<Metadata> {
  const { projectId } = await params;
  const project = getProject(projectId);

  return {
    title: project
      ? `Modifier ${project.name} | Abricot`
      : "Projet introuvable",
  };
}

export default async function EditProjectPage({
  params,
}: EditProjectPageProps) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    notFound();
  }

  return (
    <div>
      <PageHeading
        title="Modifier le projet"
        description="Mettez à jour les informations et les contributeurs de ce projet."
      />
      <ProjectForm project={project} />
    </div>
  );
}
