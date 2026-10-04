import { Document } from "@langchain/core/documents";


type TaskDocumentSource = {
    id: string;
    projectId: string;
    title: string;
    description: string | null;
    status: string;
    priority: string;
};

export function taskToDocument(
    task: TaskDocumentSource,
): Document<Record<string, string>> {
    return new Document({
        pageContent: [
            `Titre : ${task.title}`,
            `Description : ${task.description ?? "Aucune description"}`,
            `Statut : ${task.status}`,
            `Priorité : ${task.priority}`,
        ].join("\n"),
        metadata: {
            taskId: task.id,
            projectId: task.projectId,
        },
    });
}
