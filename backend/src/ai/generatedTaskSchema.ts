import { z } from "zod";
import type { CreateTaskRequest } from "../types";
import { aiConfig } from "./aiConfig";

export const generatedTaskSchema = z.object({
    title: z.string().trim().min(2).max(200),
    description: z.string().trim().max(1_000),
    status: z.literal("TODO"),
    priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
    dueDate: z.iso.date().nullable(),
});

export const generatedTasksSchema = z.object({
    tasks: z
        .array(generatedTaskSchema)
        .min(1)
        .max(aiConfig.maxGeneratedTasks),
});

export type GeneratedTask = z.infer<typeof generatedTaskSchema>;
export type GeneratedTasks = z.infer<typeof generatedTasksSchema>;

export function generatedTaskToCreateTaskRequest(
    task: GeneratedTask,
): CreateTaskRequest {
    return {
        title: task.title,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate ?? undefined,
    };
}
