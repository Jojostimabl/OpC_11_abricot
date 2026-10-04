import assert from "node:assert/strict";
import prisma from "../src/lib/prisma";

const apiUrl = process.env.TEST_API_URL ?? "http://localhost:8000";
const frontendUrl = process.env.TEST_FRONTEND_URL ?? "http://localhost:3000";
const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const password = "Test!234A";
const emails = {
  owner: `auth-owner-${suffix}@example.test`,
  admin: `auth-admin-${suffix}@example.test`,
  contributor: `auth-contributor-${suffix}@example.test`,
  outsider: `auth-outsider-${suffix}@example.test`,
};

type JsonObject = Record<string, any>;

async function apiRequest(
  path: string,
  options: RequestInit = {},
): Promise<{ response: Response; payload: JsonObject }> {
  const response = await fetch(`${apiUrl}${path}`, options);
  const payload = (await response.json()) as JsonObject;

  return { response, payload };
}

async function register(email: string, name: string): Promise<string> {
  const { response, payload } = await apiRequest("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name }),
  });

  assert.equal(response.status, 201, JSON.stringify(payload));
  assert.equal(typeof payload.data?.token, "string");

  return payload.data.token as string;
}

function authenticatedOptions(
  token: string,
  options: RequestInit = {},
): RequestInit {
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  return { ...options, headers };
}

async function main() {
  let projectId: string | undefined;

  try {
    const ownerToken = await register(emails.owner, "Olivia Owner");
    const adminToken = await register(emails.admin, "Alain Admin");
    const contributorToken = await register(
      emails.contributor,
      "Camille Contributor",
    );
    const outsiderToken = await register(emails.outsider, "Nora Nonmembre");

    const created = await apiRequest(
      "/projects",
      authenticatedOptions(ownerToken, {
        method: "POST",
        body: JSON.stringify({
          name: `Projet auth ${suffix}`,
          description: "Projet temporaire pour vérifier les autorisations.",
          contributors: [emails.contributor],
        }),
      }),
    );
    assert.equal(created.response.status, 201, JSON.stringify(created.payload));
    projectId = created.payload.data?.project?.id as string;
    assert.ok(projectId);

    const addedAdmin = await apiRequest(
      `/projects/${projectId}/contributors`,
      authenticatedOptions(ownerToken, {
        method: "POST",
        body: JSON.stringify({ email: emails.admin, role: "ADMIN" }),
      }),
    );
    assert.equal(
      addedAdmin.response.status,
      200,
      JSON.stringify(addedAdmin.payload),
    );

    const outsiderView = await apiRequest(
      `/projects/${projectId}`,
      authenticatedOptions(outsiderToken),
    );
    assert.equal(outsiderView.response.status, 403);

    const contributorView = await apiRequest(
      `/projects/${projectId}`,
      authenticatedOptions(contributorToken),
    );
    assert.equal(contributorView.response.status, 200);

    const contributorEdit = await apiRequest(
      `/projects/${projectId}`,
      authenticatedOptions(contributorToken, {
        method: "PUT",
        body: JSON.stringify({ name: "Modification interdite" }),
      }),
    );
    assert.equal(contributorEdit.response.status, 403);

    const contributorTask = await apiRequest(
      `/projects/${projectId}/tasks`,
      authenticatedOptions(contributorToken, {
        method: "POST",
        body: JSON.stringify({ title: "Tâche autorisée" }),
      }),
    );
    assert.equal(
      contributorTask.response.status,
      201,
      JSON.stringify(contributorTask.payload),
    );

    const adminEdit = await apiRequest(
      `/projects/${projectId}`,
      authenticatedOptions(adminToken, {
        method: "PUT",
        body: JSON.stringify({ name: `Projet auth modifié ${suffix}` }),
      }),
    );
    assert.equal(
      adminEdit.response.status,
      200,
      JSON.stringify(adminEdit.payload),
    );

    const frontendLogin = await fetch(`${frontendUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emails.owner, password }),
    });
    assert.equal(frontendLogin.status, 200);
    const sessionCookie = frontendLogin.headers.get("set-cookie") ?? "";
    assert.match(sessionCookie, /abricot_session=/);
    assert.match(sessionCookie, /HttpOnly/i);
    assert.match(sessionCookie, /SameSite=Lax/i);

    const profile = await fetch(`${frontendUrl}/api/auth/profile`, {
      headers: { Cookie: sessionCookie.split(";")[0] },
    });
    assert.equal(profile.status, 200);

    const adminDelete = await apiRequest(
      `/projects/${projectId}`,
      authenticatedOptions(adminToken, { method: "DELETE" }),
    );
    assert.equal(
      adminDelete.response.status,
      200,
      JSON.stringify(adminDelete.payload),
    );
    projectId = undefined;

    console.log("Auth et autorisations vérifiées avec succès.");
  } finally {
    if (projectId) {
      await prisma.project.deleteMany({ where: { id: projectId } });
    }

    await prisma.user.deleteMany({
      where: { email: { in: Object.values(emails) } },
    });
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
