import { backendFetch } from "@/lib/auth/backend-fetch";
import { forwardBackendResponse } from "@/lib/api/forward-response";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { success: false, message: "Requête invalide." },
      { status: 400 },
    );
  }

  const { projectId, tasks } = body as Record<string, unknown>;

  if (
    typeof projectId !== "string" ||
    !projectId.trim() ||
    !Array.isArray(tasks)
  ) {
    return Response.json(
      { success: false, message: "Projet ou tâches invalides." },
      { status: 400 },
    );
  }

  try {
    const response = await backendFetch(
      `/projects/${encodeURIComponent(projectId)}/tasks/confirm-generated`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks }),
      },
    );

    return forwardBackendResponse(response);
  } catch {
    return Response.json(
      { success: false, message: "Backend indisponible." },
      { status: 502 },
    );
  }
}