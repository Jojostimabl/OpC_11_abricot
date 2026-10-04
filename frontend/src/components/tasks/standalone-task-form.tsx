"use client";

import { useRouter } from "next/navigation";
import { AiTaskModal } from "@/components/modals/ai-task-modal";
import { TaskModalForm } from "@/components/modals/task-modal-form";
import type { Member } from "@/data/demo";

type StandaloneTaskFormProps = {
  projectId: string;
  members: Member[];
  aiMode: boolean;
};

export function StandaloneTaskForm({ projectId, members, aiMode }: StandaloneTaskFormProps) {
  const router = useRouter();
  const onComplete = () => router.replace(`/projects/${projectId}`);

  return (
    <div className="mt-8 max-w-2xl rounded-xl border border-line bg-surface p-5 sm:p-7">
      {aiMode ? (
        <AiTaskModal projectId={projectId} onComplete={onComplete} />
      ) : (
        <TaskModalForm projectId={projectId} members={members} onComplete={onComplete} />
      )}
    </div>
  );
}
