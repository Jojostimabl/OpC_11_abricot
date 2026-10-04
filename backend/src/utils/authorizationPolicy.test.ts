import assert from "node:assert/strict";
import test from "node:test";
import { Role } from "../types";
import {
  isProjectActionAllowed,
  type ProjectAction,
} from "./authorizationPolicy";

const contributorActions: ProjectAction[] = [
  "VIEW_PROJECT",
  "CREATE_TASK",
  "UPDATE_TASK",
  "DELETE_TASK",
  "COMMENT",
];

const administrationActions: ProjectAction[] = [
  "UPDATE_PROJECT",
  "MANAGE_CONTRIBUTORS",
];

test("un administrateur gère le projet sans pouvoir le supprimer", () => {
  for (const action of [...contributorActions, ...administrationActions]) {
    assert.equal(isProjectActionAllowed(Role.ADMIN, action), true);
  }

  assert.equal(isProjectActionAllowed(Role.ADMIN, "DELETE_PROJECT"), false);
});

test("un contributeur gère les tâches mais pas le projet", () => {
  for (const action of contributorActions) {
    assert.equal(isProjectActionAllowed(Role.CONTRIBUTOR, action), true);
  }

  for (const action of administrationActions) {
    assert.equal(isProjectActionAllowed(Role.CONTRIBUTOR, action), false);
  }

  assert.equal(isProjectActionAllowed(Role.CONTRIBUTOR, "DELETE_PROJECT"), false);
});

test("un non-membre n'a aucun droit", () => {
  for (const action of [...contributorActions, ...administrationActions]) {
    assert.equal(isProjectActionAllowed(null, action), false);
  }

  assert.equal(isProjectActionAllowed(null, "DELETE_PROJECT"), false);
});
