import assert from "node:assert/strict";
import { test } from "node:test";
import {
  validateCreateTaskData,
  validateUpdateProjectData,
} from "./validation";

test("la création de tâche accepte un statut connu", () => {
  assert.deepEqual(
    validateCreateTaskData({ title: "Nouvelle tâche", status: "IN_PROGRESS" }),
    [],
  );
});

test("la création de tâche refuse un statut inconnu", () => {
  assert.ok(
    validateCreateTaskData({ title: "Nouvelle tâche", status: "UNKNOWN" }).some(
      (error) => error.field === "status",
    ),
  );
});

test("la mise à jour de projet valide les identifiants des contributeurs", () => {
  assert.deepEqual(
    validateUpdateProjectData({ contributorIds: ["user-1", "user-2"] }),
    [],
  );
  assert.ok(
    validateUpdateProjectData({ contributorIds: [""] }).some(
      (error) => error.field === "contributorIds",
    ),
  );
});

test("la mise à jour de projet accepte seulement les rôles des membres sélectionnés", () => {
  assert.deepEqual(
    validateUpdateProjectData({
      contributorIds: ["user-1"],
      memberRoles: { "user-1": "ADMIN" },
    }),
    [],
  );
  assert.ok(
    validateUpdateProjectData({
      contributorIds: ["user-1"],
      memberRoles: { "user-2": "ADMIN" },
    }).some((error) => error.field === "memberRoles"),
  );
  assert.ok(
    validateUpdateProjectData({
      contributorIds: ["user-1"],
      memberRoles: { "user-1": "OWNER" as "ADMIN" },
    }).some((error) => error.field === "memberRoles"),
  );
});
