import "server-only";

import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/constants";

type AuthenticationEndpoint = "/auth/login" | "/auth/register";

function getBackendUrl(endpoint: string): string {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    throw new Error("La variable d’environnement BACKEND_URL est absente.");
  }

  return new URL(endpoint, `${backendUrl.replace(/\/$/, "")}/`).toString();
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function isAuthenticationPayload(
  payload: unknown,
): payload is { data: { token: string; user: unknown } } {
  if (!payload || typeof payload !== "object" || !("data" in payload)) {
    return false;
  }

  const data = payload.data;

  return (
    !!data &&
    typeof data === "object" &&
    "token" in data &&
    typeof data.token === "string" &&
    "user" in data
  );
}

export async function handleAuthenticationRequest(
  request: Request,
  endpoint: AuthenticationEndpoint,
): Promise<NextResponse> {
  let credentials: unknown;

  try {
    credentials = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Corps de requête JSON invalide." },
      { status: 400 },
    );
  }

  try {
    const backendResponse = await fetch(getBackendUrl(endpoint), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
      cache: "no-store",
    });
    const payload = await readJson(backendResponse);

    if (!backendResponse.ok) {
      return NextResponse.json(
        payload ?? {
          success: false,
          message: "La demande d’authentification a échoué.",
        },
        { status: backendResponse.status },
      );
    }

    if (!isAuthenticationPayload(payload)) {
      return NextResponse.json(
        { success: false, message: "Réponse inattendue du serveur." },
        { status: 502 },
      );
    }

    const response = NextResponse.json({ user: payload.data.user });

    response.cookies.set(SESSION_COOKIE_NAME, payload.data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
      priority: "high",
    });

    return response;
  } catch (error) {
    console.error("Erreur de communication avec le backend:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Le serveur d’authentification est indisponible.",
      },
      { status: 503 },
    );
  }
}
