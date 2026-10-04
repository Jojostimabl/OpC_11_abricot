import "server-only";

import { backendFetch } from "@/lib/auth/backend-fetch";
import type { CurrentUser } from "@/lib/auth/session";
import type { Member, Project, Task, TaskStatus } from "@/data/demo";

type ApiUser = {
  id: string;
  email: string;
  name: string | null;
};

type ApiProjectMember = {
  role: "ADMIN" | "CONTRIBUTOR";
  user: ApiUser;
};

type ApiProject = {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  owner: ApiUser;
  members: ApiProjectMember[];
  tasks?: Array<{ status: string }>;
  _count?: { tasks: number };
  userRole: "ADMIN" | "CONTRIBUTOR" | null;
};

type ApiTask = {
  id: string;
  title: string;
  description: string | null;
  projectId: string;
  project?: { id: string; name: string };
  dueDate: string | null;
  status: string;
  priority: string;
  assignees?: Array<{ user: ApiUser }>;
  comments?: unknown[];
};

type ApiEnvelope<T> = {
  data?: T;
};

function getInitials(name: string): string {
  return name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function mapUser(user: ApiUser): Member {
  const name = user.name?.trim() || user.email;

  return {
    id: user.id,
    email: user.email,
    initials: getInitials(name),
    name,
  };
}

function mapProject(project: ApiProject, user: CurrentUser): Project {
  const memberUsers = project.members.filter(
    (member) => member.user.id !== project.owner.id,
  );
  const completedTasks =
    project.tasks?.filter((task) => task.status === "DONE").length ?? 0;
  const userRole =
    project.userRole ?? (project.ownerId === user.id ? "ADMIN" : "CONTRIBUTOR");

  return {
    id: project.id,
    name: project.name,
    description: project.description ?? "",
    completedTasks,
    totalTasks: project._count?.tasks ?? project.tasks?.length ?? 0,
    members: [
      mapUser(project.owner),
      ...memberUsers.map(({ user: member, role }) => ({
        ...mapUser(member),
        role,
      })),
    ],
    role:
      project.ownerId === user.id
        ? "Propriétaire"
        : userRole === "ADMIN"
          ? "Administrateur"
          : "Contributeur",
    userRole,
  };
}

function mapStatus(status: string): TaskStatus {
  switch (status) {
    case "IN_PROGRESS":
      return "En cours";
    case "DONE":
      return "Terminée";
    case "CANCELLED":
      return "Annulée";
    default:
      return "À faire";
  }
}

function formatDueDate(value: string | null): string {
  if (!value) {
    return "Sans échéance";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    timeZone: "Europe/Paris",
  }).format(new Date(value));
}

function mapTask(task: ApiTask, fallbackProjectName = "Projet"): Task {
  return {
    id: task.id,
    title: task.title,
    description: task.description ?? "",
    projectId: task.projectId,
    projectName: task.project?.name ?? fallbackProjectName,
    dueDate: formatDueDate(task.dueDate),
    dueDateISO: task.dueDate?.slice(0, 10) ?? "",
    status: mapStatus(task.status),
    priority:
      task.priority === "LOW" ||
      task.priority === "HIGH" ||
      task.priority === "URGENT"
        ? task.priority
        : "MEDIUM",
    assignees: task.assignees?.map(({ user }) => mapUser(user)) ?? [],
    comments: task.comments?.length ?? 0,
  };
}

async function parseEnvelope<T>(response: Response): Promise<ApiEnvelope<T>> {
  if (!response.ok) {
    throw new Error(`Le backend a répondu avec le statut ${response.status}.`);
  }

  return (await response.json()) as ApiEnvelope<T>;
}

export async function getUserProjects(user: CurrentUser): Promise<Project[]> {
  const payload = await parseEnvelope<{ projects: ApiProject[] }>(
    await backendFetch("/projects"),
  );

  return (
    payload.data?.projects?.map((project) => mapProject(project, user)) ?? []
  );
}

export async function getUserProject(
  projectId: string,
  user: CurrentUser,
): Promise<Project | null> {
  const response = await backendFetch(
    `/projects/${encodeURIComponent(projectId)}`,
  );

  if (response.status === 403 || response.status === 404) {
    return null;
  }

  const payload = await parseEnvelope<{ project: ApiProject }>(response);

  return payload.data?.project ? mapProject(payload.data.project, user) : null;
}

export async function getUserProjectTasks(
  projectId: string,
  projectName: string,
): Promise<Task[]> {
  const payload = await parseEnvelope<{ tasks: ApiTask[] }>(
    await backendFetch(`/projects/${encodeURIComponent(projectId)}/tasks`),
  );

  return payload.data?.tasks?.map((task) => mapTask(task, projectName)) ?? [];
}

export async function getAssignedTasks(): Promise<Task[]> {
  const payload = await parseEnvelope<{ tasks: ApiTask[] }>(
    await backendFetch("/dashboard/assigned-tasks"),
  );

  return payload.data?.tasks?.map((task) => mapTask(task)) ?? [];
}
