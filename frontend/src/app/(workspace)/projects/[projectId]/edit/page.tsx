import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/projects/project-form";
import { PageHeading } from "@/components/ui/page-heading";
import { getUserProject } from "@/lib/api/project-data";
import { requireCurrentUser } from "@/lib/auth/session";

type EditProjectPageProps = {
  params: Promise<{ projectId: string }>;
};

export const metadata: Metadata = {
  title: "Modifier le projet | Abricot",
};

export default async function EditProjectPage({
  params,
}: EditProjectPageProps) {
  const { projectId } = await params;
  const user = await requireCurrentUser();
  const project = await getUserProject(projectId, user);

  if (!project || project.userRole !== "ADMIN") {
    notFound();
  }

  return (
    <div>
      <PageHeading
        title="Modifier le projet"
        description="Mettez à jour les informations et les contributeurs de ce projet."
      />
      <ProjectForm project={project} currentUserId={user.id} />
    </div>
  );
}
