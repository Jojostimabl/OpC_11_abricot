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
import { generateProjectTaskDrafts } from "../ai/taskGenerationService";

const generationRequestSchema = z.object({
    prompt: z.string().trim().min(10).max(2_000),
});

export async function generateTaskDrafts(
    req: AuthRequest,
    res: Response,
): Promise<void> {
    try {
        if (!req.user) {
            sendError(res, "Utilisateur non authentifié", "UNAUTHORIZED", 401);
            return;
        }

        const projectId = req.params.id;
        if (!projectId || typeof projectId !== "string"){
            sendError(res, "ID de projet invalide", "INVALID_PROJECT_ID", 400);
            return;
        }

        const parsed = generationRequestSchema.safeParse(req.body);
        if (!parsed.success){
            sendValidationError(
                res,
                "Demande de génération invalide",
                parsed.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
                })),
            );
            return;
        }

        const project = await prisma.project.findUnique({
            where: { id: projectId},
            select: { id: true},
        });
        if (!project){
            sendError(res, "Projet non trouvé", "PROJECT_NOT_FOUND", 404);
            return;
        }

        if (!(await canCreateTasks(req.user.id, projectId))){
            sendError(res, "Accès refusé au projet", "FORBIDDEN", 403);
            return;
        }

        const tasks = await generateProjectTaskDrafts(
            projectId,
            parsed.data.prompt,
        );

        sendSuccess(res, "Brouillons de tâches générés avec succès", {tasks});

    } catch (error) {
        console.error("Erreur lors de la génération des brouillons de tâches :", error);
        sendServerError(res, "Erreur interne du serveur", "INTERNAL_SERVER_ERROR");
    }
}
