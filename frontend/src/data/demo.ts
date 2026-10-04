export type TaskStatus = "À faire" | "En cours" | "Terminée" | "Annulée";

export type ProjectMemberRole = "ADMIN" | "CONTRIBUTOR";

export type Member = {
  id?: string;
  initials: string;
  name: string;
  email?: string;
  role?: ProjectMemberRole;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  completedTasks: number;
  totalTasks: number;
  members: Member[];
  role: "Propriétaire" | "Administrateur" | "Contributeur";
  userRole?: ProjectMemberRole;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  projectId: string;
  projectName: string;
  dueDate: string;
  dueDateISO: string;
  status: TaskStatus;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  assignees: Member[];
  comments: number;
};

export const members: Member[] = [
  { initials: "AD", name: "Alice Dupont" },
  { initials: "BD", name: "Bertrand Dupont" },
  { initials: "CV", name: "Chloé Vidal" },
];

export const projects: Project[] = [
  {
    id: "api-rest",
    name: "API REST sécurisée",
    description:
      "Développement de la nouvelle version de l’API REST avec authentification JWT",
    completedTasks: 3,
    totalTasks: 8,
    members,
    role: "Propriétaire",
  },
  {
    id: "espace-client",
    name: "Espace client",
    description:
      "Refonte de l’espace client et amélioration du parcours d’onboarding",
    completedTasks: 5,
    totalTasks: 12,
    members: members.slice(0, 2),
    role: "Propriétaire",
  },
  {
    id: "application-mobile",
    name: "Application mobile",
    description:
      "Conception de l’application mobile pour le suivi des projets en déplacement",
    completedTasks: 2,
    totalTasks: 10,
    members: [members[0], members[2]],
    role: "Contributeur",
  },
  {
    id: "design-system",
    name: "Design system",
    description:
      "Création d’une bibliothèque de composants partagée et accessible",
    completedTasks: 9,
    totalTasks: 14,
    members,
    role: "Propriétaire",
  },
  {
    id: "migration-cloud",
    name: "Migration cloud",
    description:
      "Préparation et suivi de la migration de l’infrastructure de production",
    completedTasks: 7,
    totalTasks: 9,
    members: members.slice(0, 2),
    role: "Propriétaire",
  },
  {
    id: "documentation",
    name: "Documentation produit",
    description:
      "Centralisation de la documentation fonctionnelle et technique du produit",
    completedTasks: 4,
    totalTasks: 7,
    members: [members[0], members[2]],
    role: "Contributeur",
  },
];

export const tasks: Task[] = [
  {
    id: "auth-jwt",
    title: "Authentification JWT",
    description: "Implémenter le système d’authentification avec tokens JWT",
    projectId: "api-rest",
    projectName: "API REST sécurisée",
    dueDate: "9 mars",
    dueDateISO: "2026-03-09",
    status: "À faire",
    priority: "MEDIUM",
    assignees: members.slice(0, 2),
    comments: 2,
  },
  {
    id: "routes-projets",
    title: "Routes de gestion des projets",
    description: "Créer les routes sécurisées de création et de modification",
    projectId: "api-rest",
    projectName: "API REST sécurisée",
    dueDate: "12 mars",
    dueDateISO: "2026-03-12",
    status: "En cours",
    priority: "MEDIUM",
    assignees: members.slice(1),
    comments: 4,
  },
  {
    id: "tests-api",
    title: "Tests d’intégration de l’API",
    description: "Couvrir les parcours critiques et les contrôles d’accès",
    projectId: "api-rest",
    projectName: "API REST sécurisée",
    dueDate: "16 mars",
    dueDateISO: "2026-03-16",
    status: "Terminée",
    priority: "MEDIUM",
    assignees: [members[2]],
    comments: 1,
  },
  {
    id: "onboarding",
    title: "Simplifier l’onboarding",
    description:
      "Réduire le nombre d’étapes avant la création du premier projet",
    projectId: "espace-client",
    projectName: "Espace client",
    dueDate: "18 mars",
    dueDateISO: "2026-03-18",
    status: "À faire",
    priority: "MEDIUM",
    assignees: [members[0], members[2]],
    comments: 3,
  },
  {
    id: "audit-accessibilite",
    title: "Audit d’accessibilité",
    description:
      "Vérifier les parcours clavier et les contrastes des composants",
    projectId: "design-system",
    projectName: "Design system",
    dueDate: "21 mars",
    dueDateISO: "2026-03-21",
    status: "En cours",
    priority: "MEDIUM",
    assignees: [members[0]],
    comments: 2,
  },
  {
    id: "guide-contribution",
    title: "Guide de contribution",
    description: "Documenter les conventions et le processus de revue",
    projectId: "documentation",
    projectName: "Documentation produit",
    dueDate: "25 mars",
    dueDateISO: "2026-03-25",
    status: "À faire",
    priority: "MEDIUM",
    assignees: members.slice(1),
    comments: 1,
  },
];

export function getProject(projectId: string) {
  return projects.find((project) => project.id === projectId);
}

export function getProjectTasks(projectId: string) {
  return tasks.filter((task) => task.projectId === projectId);
}
