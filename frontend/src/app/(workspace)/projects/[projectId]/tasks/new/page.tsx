import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StandaloneTaskForm } from "@/components/tasks/standalone-task-form";
import { PageHeading } from "@/components/ui/page-heading";
import { getUserProject } from "@/lib/api/project-data";
import { requireCurrentUser } from "@/lib/auth/session";

type Props = {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
};

export const metadata: Metadata = { title: "Créer une tâche | Abricot" };

export default async function NewTaskPage({ params, searchParams }: Props) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const user = await requireCurrentUser();
  const project = await getUserProject(projectId, user);
  if (!project) notFound();

  const aiMode = query.mode === "ai";
  return (
    <div>
      <PageHeading
        title={aiMode ? "Générer des tâches avec l’IA" : "Créer une tâche"}
        description={`Ajoutez des tâches au projet « ${project.name} ».`}
      />
      <StandaloneTaskForm projectId={project.id} members={project.members} aiMode={aiMode} />
    </div>
  );
}
