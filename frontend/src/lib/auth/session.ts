import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backendFetch } from "@/lib/auth/backend-fetch";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";

export type CurrentUser = {
  id: string;
  email: string;
  name?: string;
};

type ProfilePayload = {
  data?: {
    user?: unknown;
  };
};

function isCurrentUser(value: unknown): value is CurrentUser {
  return (
    !!value &&
    typeof value === "object" &&
    "id" in value &&
    typeof value.id === "string" &&
    "email" in value &&
    typeof value.email === "string" &&
    (!("name" in value) ||
      value.name === null ||
      typeof value.name === "string")
  );
}

export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();

  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function requireSessionToken(): Promise<string> {
  const token = await getSessionToken();

  if (!token) {
    redirect("/connexion");
  }

  return token;
}

export async function requireCurrentUser(): Promise<CurrentUser> {
  const response = await backendFetch("/auth/profile");

  if (response.status === 401 || response.status === 403) {
    redirect("/connexion");
  }

  if (!response.ok) {
    throw new Error("Impossible de récupérer la session utilisateur.");
  }

  const payload = (await response.json()) as ProfilePayload;
  const user = payload.data?.user;

  if (!isCurrentUser(user)) {
    throw new Error("Le profil retourné par le backend est invalide.");
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name ?? undefined,
  };
}
