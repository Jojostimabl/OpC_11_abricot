import assert from "node:assert/strict";
import { test } from "node:test";
import { filterTasks, filterTasksForMonth, sortTasksByPriority } from "./task-list.ts";

const baseTask = {
  description: "",
  projectId: "project-1",
  projectName: "Projet Démo",
  dueDate: "Sans échéance",
  dueDateISO: "",
  status: "À faire",
  assignees: [],
  comments: 0,
};

const tasks = [
  { ...baseTask, id: "low", title: "Documentation", priority: "LOW" },
  { ...baseTask, id: "high", title: "Sécurité", priority: "HIGH" },
  { ...baseTask, id: "urgent", title: "Déploiement", priority: "URGENT" },
  {
    ...baseTask,
    id: "medium",
    title: "Revue",
    status: "En cours",
    priority: "MEDIUM",
  },
];

test("les tâches sont triées par priorité métier", () => {
  assert.deepEqual(
    sortTasksByPriority(tasks).map((task) => task.id),
    ["urgent", "high", "medium", "low"],
  );
  assert.equal(tasks[0].id, "low", "le tableau source ne doit pas être muté");
});

test("la recherche ignore la casse et les accents", () => {
  assert.deepEqual(
    filterTasks(tasks, "securite").map((task) => task.id),
    ["high"],
  );
});

test("le statut et la recherche se combinent", () => {
  assert.deepEqual(
    filterTasks(tasks, "revue", "En cours").map((task) => task.id),
    ["medium"],
  );
  assert.deepEqual(filterTasks(tasks, "revue", "À faire"), []);
});

test("le Kanban ne garde que les échéances du mois courant", () => {
  const dated = [
    { ...tasks[0], dueDateISO: "2026-10-01" },
    { ...tasks[1], dueDateISO: "2026-10-31" },
    { ...tasks[2], dueDateISO: "2026-11-01" },
    tasks[3],
  ];
  assert.deepEqual(filterTasksForMonth(dated, "2026-10").map((task) => task.id), ["low", "high"]);
});
