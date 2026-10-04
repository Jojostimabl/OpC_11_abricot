import { Request, Response } from "express";
import prisma from "../lib/prisma";
import {
  CreateProjectRequest,
  UpdateProjectRequest,
  AddContributorRequest,
  AuthRequest,
  Role,
} from "../types";
import {
  isValidEmail,
  validateCreateProjectData,
  validateUpdateProjectData,
} from "../utils/validation";
import {
  hasProjectAccess,
  canModifyProject,
  canDeleteProject,
  canManageContributors,
  getUserProjectRole,
} from "../utils/permissions";
import {
  sendSuccess,
  sendError,
  sendValidationError,
  sendServerError,
} from "../utils/response";

/**
 * @swagger
 * /projects:
 *   post:
 *     summary: Créer un nouveau projet
 *     tags: [Projets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nom du projet
 *                 example: "Mon Projet"
 *               description:
 *                 type: string
 *                 description: Description du projet
 *                 example: "Description du projet"
 *               contributors:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: email
 *                 description: Liste des emails des contributeurs
 *                 example: ["user1@example.com", "user2@example.com"]
 *     responses:
 *       201:
 *         description: Projet créé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Project'
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const createProject = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, description, contributors }: CreateProjectRequest = req.body;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      sendError(res, "Utilisateur non authentifié", "UNAUTHORIZED", 401);
      return;
    }

    // Validation des données
    const validationErrors = validateCreateProjectData({
      name,
      description,
      contributors,
    });
    if (validationErrors.length > 0) {
      sendValidationError(
        res,
        "Données de création de projet invalides",
        validationErrors,
      );
      return;
    }

    // Créer le projet
    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        ownerId: authReq.user.id,
      },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
        },
      },
    });

    // Ajouter les contributeurs si fournis
    if (contributors && contributors.length > 0) {
      const contributorUsers = await prisma.user.findMany({
        where: {
          id: { not: authReq.user.id },
          email: {
            in: contributors.map((email) => email.toLowerCase()),
          },
        },
        select: {
          id: true,
          email: true,
        },
      });

      if (contributorUsers.length > 0) {
        // Créer les membres un par un pour éviter les doublons
        for (const user of contributorUsers) {
          try {
            await prisma.projectMember.create({
              data: {
                userId: user.id,
                projectId: project.id,
                role: "CONTRIBUTOR",
              },
            });
          } catch (error) {
            // Ignorer les erreurs de doublons
            console.log(`Utilisateur ${user.email} déjà membre du projet`);
          }
        }
      }
    }

    // Récupérer le projet avec les membres mis à jour
    const projectWithMembers = await prisma.project.findUnique({
      where: { id: project.id },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
        },
        _count: {
          select: {
            tasks: true,
          },
        },
      },
    });

    sendSuccess(
      res,
      "Projet créé avec succès",
      { project: projectWithMembers },
      201,
    );
  } catch (error) {
    console.error("Erreur lors de la création du projet:", error);
    sendServerError(res, "Erreur lors de la création du projet");
  }
};

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: Récupérer tous les projets de l'utilisateur connecté
 *     tags: [Projets]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des projets récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         projects:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/Project'
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getProjects = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      sendError(res, "Utilisateur non authentifié", "UNAUTHORIZED", 401);
      return;
    }

    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { ownerId: authReq.user.id },
          {
            members: {
              some: {
                userId: authReq.user.id,
              },
            },
          },
        ],
      },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
        },
        tasks: {
          select: { status: true },
        },
        _count: {
          select: {
            tasks: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    // Ajouter le rôle de l'utilisateur pour chaque projet
    const projectsWithRoles = await Promise.all(
      projects.map(async (project) => {
        const role = await getUserProjectRole(authReq.user!.id, project.id);
        return {
          ...project,
          userRole: role,
        };
      }),
    );

    sendSuccess(res, "Projets récupérés avec succès", {
      projects: projectsWithRoles,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des projets:", error);
    sendServerError(res, "Erreur lors de la récupération des projets");
  }
};

/**
 * Récupérer un projet spécifique
 * GET /projects/:id
 */
export const getProject = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      sendError(res, "Utilisateur non authentifié", "UNAUTHORIZED", 401);
      return;
    }

    // Vérifier l'accès au projet
    const hasAccess = await hasProjectAccess(authReq.user.id, id);
    if (!hasAccess) {
      sendError(res, "Accès refusé au projet", "FORBIDDEN", 403);
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
        },
        tasks: {
          include: {
            creator: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        _count: {
          select: {
            tasks: true,
          },
        },
      },
    });

    if (!project) {
      sendError(res, "Projet non trouvé", "PROJECT_NOT_FOUND", 404);
      return;
    }

    // Ajouter le rôle de l'utilisateur
    const role = await getUserProjectRole(authReq.user.id, id);

    sendSuccess(res, "Projet récupéré avec succès", {
      project: { ...project, userRole: role },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération du projet:", error);
    sendServerError(res, "Erreur lors de la récupération du projet");
  }
};

/**
 * Mettre à jour un projet
 * PUT /projects/:id
 */
export const updateProject = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description, contributorIds, memberRoles }: UpdateProjectRequest =
      req.body;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      sendError(res, "Utilisateur non authentifié", "UNAUTHORIZED", 401);
      return;
    }

    // Validation des données
    const validationErrors = validateUpdateProjectData({
      name,
      description,
      contributorIds,
      memberRoles,
    });
    if (validationErrors.length > 0) {
      sendValidationError(
        res,
        "Données de mise à jour invalides",
        validationErrors,
      );
      return;
    }

    // Vérifier les permissions
    const canModify = await canModifyProject(authReq.user.id, id);
    if (!canModify) {
      sendError(
        res,
        "Vous n'avez pas les permissions pour modifier ce projet",
        "FORBIDDEN",
        403,
      );
      return;
    }

    if (
      (contributorIds !== undefined || memberRoles !== undefined) &&
      !(await canManageContributors(authReq.user.id, id))
    ) {
      sendError(res, "Gestion des contributeurs interdite", "FORBIDDEN", 403);
      return;
    }

    // Préparer les données de mise à jour
    const updateData: any = {};
    if (name !== undefined) {
      updateData.name = name.trim();
    }
    if (description !== undefined) {
      updateData.description = description?.trim() || null;
    }

    const project = await prisma.project.findUnique({
      where: { id },
      select: {
        ownerId: true,
        members: { select: { userId: true, role: true } },
      },
    });

    if (!project) {
      sendError(res, "Projet non trouvé", "PROJECT_NOT_FOUND", 404);
      return;
    }

    const nextContributorIds = contributorIds
      ? [...new Set(contributorIds)]
      : null;

    if (nextContributorIds) {
      if (nextContributorIds.includes(project.ownerId)) {
        sendError(
          res,
          "Le propriétaire ne peut pas être ajouté comme contributeur",
          "INVALID_CONTRIBUTORS",
          400,
        );
        return;
      }

      const existingUsers = await prisma.user.count({
        where: { id: { in: nextContributorIds } },
      });

      if (existingUsers !== nextContributorIds.length) {
        sendError(
          res,
          "Certains contributeurs sont introuvables",
          "INVALID_CONTRIBUTORS",
          400,
        );
        return;
      }
    }

    const currentIds = new Set(project.members.map(({ userId }) => userId));
    const nextIds = new Set(nextContributorIds ?? currentIds);
    const removedIds = [...currentIds].filter((userId) => !nextIds.has(userId));
    const addedIds = [...nextIds].filter((userId) => !currentIds.has(userId));
    const changedRoles = project.members.filter(
      (member) =>
        nextIds.has(member.userId) &&
        memberRoles?.[member.userId] !== undefined &&
        member.role !== memberRoles[member.userId],
    );

    const updatedProject = await prisma.$transaction(async (transaction) => {
      if (Object.keys(updateData).length > 0) {
        await transaction.project.update({ where: { id }, data: updateData });
      }

      if (removedIds.length > 0) {
        await transaction.taskAssignee.deleteMany({
          where: { userId: { in: removedIds }, task: { projectId: id } },
        });
        await transaction.projectMember.deleteMany({
          where: { projectId: id, userId: { in: removedIds } },
        });
      }

      if (addedIds.length > 0) {
        await transaction.projectMember.createMany({
          data: addedIds.map((userId) => ({
            projectId: id,
            userId,
            role: memberRoles?.[userId] ?? "CONTRIBUTOR",
          })),
        });
      }

      for (const member of changedRoles) {
        await transaction.projectMember.update({
          where: { userId_projectId: { userId: member.userId, projectId: id } },
          data: { role: memberRoles![member.userId] },
        });
      }

      return transaction.project.findUnique({
        where: { id },
        include: {
          owner: { select: { id: true, email: true, name: true } },
          members: {
            include: {
              user: { select: { id: true, email: true, name: true } },
            },
          },
          _count: { select: { tasks: true } },
        },
      });
    });

    sendSuccess(res, "Projet mis à jour avec succès", {
      project: updatedProject,
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour du projet:", error);
    sendServerError(res, "Erreur lors de la mise à jour du projet");
  }
};

/**
 * Supprimer un projet
 * DELETE /projects/:id
 */
export const deleteProject = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      sendError(res, "Utilisateur non authentifié", "UNAUTHORIZED", 401);
      return;
    }

    // Vérifier les permissions
    const canDelete = await canDeleteProject(authReq.user.id, id);
    if (!canDelete) {
      sendError(
        res,
        "Vous n'avez pas les permissions pour supprimer ce projet",
        "FORBIDDEN",
        403,
      );
      return;
    }

    // Supprimer le projet (les relations seront supprimées automatiquement grâce à onDelete: Cascade)
    await prisma.project.delete({
      where: { id },
    });

    sendSuccess(res, "Projet supprimé avec succès");
  } catch (error) {
    console.error("Erreur lors de la suppression du projet:", error);
    sendServerError(res, "Erreur lors de la suppression du projet");
  }
};

/**
 * Ajouter un contributeur à un projet
 * POST /projects/:id/contributors
 */
export const addContributor = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { email, role = Role.CONTRIBUTOR }: AddContributorRequest = req.body;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      sendError(res, "Utilisateur non authentifié", "UNAUTHORIZED", 401);
      return;
    }

    // Vérifier les permissions
    const canManage = await canManageContributors(authReq.user.id, id);
    if (!canManage) {
      sendError(
        res,
        "Vous n'avez pas les permissions pour modifier ce projet",
        "FORBIDDEN",
        403,
      );
      return;
    }

    if (!Object.values(Role).includes(role as Role)) {
      sendError(res, "Rôle invalide", "INVALID_ROLE", 400);
      return;
    }

    if (typeof email !== "string" || !isValidEmail(email)) {
      sendError(res, "Adresse email invalide", "INVALID_EMAIL", 400);
      return;
    }

    // Vérifier que l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      sendError(res, "Utilisateur non trouvé", "USER_NOT_FOUND", 404);
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id },
      select: { ownerId: true },
    });

    if (!project) {
      sendError(res, "Projet non trouvé", "PROJECT_NOT_FOUND", 404);
      return;
    }

    if (project.ownerId === user.id) {
      sendError(
        res,
        "Le propriétaire est déjà administrateur du projet",
        "USER_IS_PROJECT_OWNER",
        409,
      );
      return;
    }

    // Vérifier que l'utilisateur n'est pas déjà membre
    const existingMember = await prisma.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId: user.id,
          projectId: id,
        },
      },
    });

    if (existingMember) {
      sendError(
        res,
        "L'utilisateur est déjà membre de ce projet",
        "USER_ALREADY_MEMBER",
        409,
      );
      return;
    }

    // Ajouter le membre
    await prisma.projectMember.create({
      data: {
        userId: user.id,
        projectId: id,
        role,
      },
    });

    sendSuccess(res, "Contributeur ajouté avec succès");
  } catch (error) {
    console.error("Erreur lors de l'ajout du contributeur:", error);
    sendServerError(res, "Erreur lors de l'ajout du contributeur");
  }
};

/**
 * Retirer un contributeur d'un projet
 * DELETE /projects/:id/contributors/:userId
 */
export const removeContributor = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id, userId } = req.params;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      sendError(res, "Utilisateur non authentifié", "UNAUTHORIZED", 401);
      return;
    }

    // Vérifier les permissions
    const canManage = await canManageContributors(authReq.user.id, id);
    if (!canManage) {
      sendError(
        res,
        "Vous n'avez pas les permissions pour modifier ce projet",
        "FORBIDDEN",
        403,
      );
      return;
    }

    // Vérifier que l'utilisateur n'essaie pas de se retirer lui-même s'il est propriétaire
    const project = await prisma.project.findUnique({
      where: { id },
      select: { ownerId: true },
    });

    if (!project) {
      sendError(res, "Projet non trouvé", "PROJECT_NOT_FOUND", 404);
      return;
    }

    if (project.ownerId === userId) {
      sendError(
        res,
        "Le propriétaire du projet ne peut pas se retirer",
        "CANNOT_REMOVE_OWNER",
        400,
      );
      return;
    }

    // Révoquer aussi les assignations pour ne laisser aucune donnée du projet
    // dans le tableau de bord d'un ancien membre.
    await prisma.$transaction([
      prisma.taskAssignee.deleteMany({
        where: {
          userId,
          task: { projectId: id },
        },
      }),
      prisma.projectMember.deleteMany({
        where: {
          userId,
          projectId: id,
        },
      }),
    ]);

    sendSuccess(res, "Contributeur retiré avec succès");
  } catch (error) {
    console.error("Erreur lors du retrait du contributeur:", error);
    sendServerError(res, "Erreur lors du retrait du contributeur");
  }
};

/**
 * @swagger
 * /users/search:
 *   get:
 *     summary: Rechercher des utilisateurs pour l'autocomplete
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 2
 *         description: Terme de recherche (nom ou email)
 *         example: "alice"
 *     responses:
 *       200:
 *         description: Utilisateurs trouvés avec succès
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         users:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/User'
 *       400:
 *         description: Paramètre de recherche invalide
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const searchUsers = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { query } = req.query;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      sendError(res, "Utilisateur non authentifié", "UNAUTHORIZED", 401);
      return;
    }

    if (!query || typeof query !== "string") {
      sendError(res, "Paramètre de recherche requis", "MISSING_QUERY", 400);
      return;
    }

    const searchQuery = query.trim();
    if (searchQuery.length < 2) {
      sendError(
        res,
        "La recherche doit contenir au moins 2 caractères",
        "INVALID_QUERY",
        400,
      );
      return;
    }

    const users = await prisma.user.findMany({
      where: {
        OR: [
          {
            email: {
              contains: searchQuery,
            },
          },
          {
            name: {
              contains: searchQuery,
            },
          },
        ],
      },
      select: {
        id: true,
        email: true,
        name: true,
      },
      take: 10, // Limiter à 10 résultats
      orderBy: [{ name: "asc" }, { email: "asc" }],
    });

    sendSuccess(res, "Utilisateurs trouvés", { users });
  } catch (error) {
    console.error("Erreur lors de la recherche d'utilisateurs:", error);
    sendServerError(res, "Erreur lors de la recherche d'utilisateurs");
  }
};
