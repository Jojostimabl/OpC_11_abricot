import "server-only";

import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";

export type BackendFetchOptions = RequestInit;

function getBackendUrl(path: string): string {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    throw new Error("La variable d’environnement BACKEND_URL est absente.");
  }

  return new URL(path, `${backendUrl.replace(/\/$/, "")}/`).toString();
}

export async function backendFetch(
  path: string,
  options: BackendFetchOptions = {},
): Promise<Response> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return Response.json(
      { success: false, message: "Authentification requise." },
      { status: 401 },
    );
  }

  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Accept", "application/json");

  return fetch(getBackendUrl(path), {
    ...options,
    headers,
    cache: options.cache ?? "no-store",
  });
}
