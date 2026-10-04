import type { Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import type { AuthRequest } from "../types";
import { canCreateTasks } from "../utils/permissions";
import {
  sendError,
  sendServerError,
  sendSuccess,
  sendValidationError,
} from "../utils/response";
import {
  generatedTaskSchema,
  generatedTaskToCreateTaskRequest,
} from "../ai/generatedTaskSchema";

const MAX_TASKS_TO_CONFIRM = 20;

const confirmationSchema = z.object({
    tasks: z.array(generatedTaskSchema.strict())
        .min(1)
        .max(MAX_TASKS_TO_CONFIRM),
}).strict();

export async function confirmGeneratedTasks(
    req: AuthRequest,
    res: Response,
): Promise<void> {
    try {
        if (!req.user){
            sendError(res,  "Authentification requise", "UNAUTHORIZED", 401);
            return;
        }

        const projectId = req.params.id;
        const userId = req.user.id;

        const parsed = confirmationSchema.safeParse(req.body);

        if (!parsed.success) {
            sendValidationError(
                res,
                "Brouillons invalides",
                parsed.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
                })),
            );
            return;
        }

        const project = await prisma.project.findUnique({
            where: { id: projectId },
            select: { id: true},
        });

        if (!project) {
            sendError(res, "Projet non trouvé", "PROJECT_NOT_FOUND", 404);
            return;
        }

        if (!(await canCreateTasks(userId, projectId))) {
            sendError(res, "Accès refusée", "FORBIDDEN", 403);
            return;
        }

        const writes = parsed.data.tasks.map((draft) =>{
            const task = generatedTaskToCreateTaskRequest(draft);

            return prisma.task.create({
                data:{
                    title: task.title,
                    description: task.description || null,
                    priority: task.priority ?? "MEDIUM",
                    dueDate: task.dueDate ? new Date(task.dueDate) : null,
                    projectId,
                    creatorId: userId,
                },
            });
        });

        const createdTasks = await prisma.$transaction(writes);

        sendSuccess(res, "Tâches confirmées", { tasks: createdTasks }, 201);
    } catch (error) {
        console.error("Erreur lors de la confirmation des tâches :", error);
        sendServerError(res, "Impossible de créer les tâches");
    }
}