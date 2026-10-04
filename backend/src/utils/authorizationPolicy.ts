import { Role } from "../types";

export type ProjectAction =
  | "VIEW_PROJECT"
  | "UPDATE_PROJECT"
  | "DELETE_PROJECT"
  | "MANAGE_CONTRIBUTORS"
  | "CREATE_TASK"
  | "UPDATE_TASK"
  | "DELETE_TASK"
  | "COMMENT";

const contributorActions: readonly ProjectAction[] = [
  "VIEW_PROJECT",
  "CREATE_TASK",
  "UPDATE_TASK",
  "DELETE_TASK",
  "COMMENT",
];

const actionsByRole: Record<Role, readonly ProjectAction[]> = {
  [Role.ADMIN]: [
    ...contributorActions,
    "UPDATE_PROJECT",
    "MANAGE_CONTRIBUTORS",
  ],
  [Role.CONTRIBUTOR]: contributorActions,
};

export function isProjectActionAllowed(
  role: Role | null,
  action: ProjectAction,
): boolean {
  return role !== null && actionsByRole[role].includes(action);
}
