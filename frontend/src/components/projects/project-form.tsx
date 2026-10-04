"use client";

import { useRouter } from "next/navigation";
import { ProjectModalForm } from "@/components/modals/project-modal-form";
import type { Project } from "@/data/demo";

type ProjectFormProps = {
  project?: Project;
  currentUserId: string;
};

export function ProjectForm({ project, currentUserId }: ProjectFormProps) {
  const router = useRouter();

  return (
    <div className="mt-8 max-w-2xl rounded-xl border border-line bg-surface p-5 sm:p-7">
      <ProjectModalForm
        project={project}
        currentUserId={currentUserId}
        onComplete={() => router.replace(project ? `/projects/${project.id}` : "/projects")}
      />
    </div>
  );
}
