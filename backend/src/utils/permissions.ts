import prisma from "../lib/prisma";
import { Role } from "../types";
import {
  isProjectActionAllowed,
  type ProjectAction,
} from "./authorizationPolicy";

/**
 * Calcule le rôle effectif à partir de la base au moment de chaque requête.
 * Le propriétaire est toujours administrateur, même sans ligne ProjectMember.
 */
export const getUserProjectRole = async (
  userId: string,
  projectId: string,
): Promise<Role | null> => {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      ownerId: true,
      members: {
        where: { userId },
        take: 1,
        select: { role: true },
      },
    },
  });

  if (!project) {
    return null;
  }

  if (project.ownerId === userId) {
    return Role.ADMIN;
  }

  const memberRole = project.members[0]?.role;

  return memberRole && Object.values(Role).includes(memberRole as Role)
    ? (memberRole as Role)
    : null;
};

export const canPerformProjectAction = async (
  userId: string,
  projectId: string,
  action: ProjectAction,
): Promise<boolean> => {
  if (action === "DELETE_PROJECT") {
    return isProjectOwner(userId, projectId);
  }

  const role = await getUserProjectRole(userId, projectId);

  return isProjectActionAllowed(role, action);
};

export const hasProjectAccess = (
  userId: string,
  projectId: string,
): Promise<boolean> =>
  canPerformProjectAction(userId, projectId, "VIEW_PROJECT");

export const isProjectAdmin = async (
  userId: string,
  projectId: string,
): Promise<boolean> =>
  (await getUserProjectRole(userId, projectId)) === Role.ADMIN;

export const isProjectOwner = async (
  userId: string,
  projectId: string,
): Promise<boolean> => {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ownerId: true },
  });

  return project?.ownerId === userId;
};

export const canCreateTasks = (
  userId: string,
  projectId: string,
): Promise<boolean> =>
  canPerformProjectAction(userId, projectId, "CREATE_TASK");

export const canModifyTasks = (
  userId: string,
  projectId: string,
): Promise<boolean> =>
  canPerformProjectAction(userId, projectId, "UPDATE_TASK");

export const canDeleteTasks = (
  userId: string,
  projectId: string,
): Promise<boolean> =>
  canPerformProjectAction(userId, projectId, "DELETE_TASK");

export const canModifyProject = (
  userId: string,
  projectId: string,
): Promise<boolean> =>
  canPerformProjectAction(userId, projectId, "UPDATE_PROJECT");

export const canDeleteProject = (
  userId: string,
  projectId: string,
): Promise<boolean> =>
  canPerformProjectAction(userId, projectId, "DELETE_PROJECT");

export const canManageContributors = (
  userId: string,
  projectId: string,
): Promise<boolean> =>
  canPerformProjectAction(userId, projectId, "MANAGE_CONTRIBUTORS");

export const canComment = (
  userId: string,
  projectId: string,
): Promise<boolean> => canPerformProjectAction(userId, projectId, "COMMENT");
