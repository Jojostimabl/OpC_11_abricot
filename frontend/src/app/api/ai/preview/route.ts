import { backendFetch } from "@/lib/auth/backend-fetch";
import { forwardBackendResponse } from "@/lib/api/forward-response";

export async function POST(request: Request) {
    const body: unknown = await request.json().catch(()=> null);

    if (!body || typeof body !== "object") {
        return Response.json(
            { success: false, message: "Corps de requête invalide." },
            { status: 400 },
        )
    }

    const { projectId, prompt } = body as Record<string, unknown>;

    if (
        typeof projectId !== "string" ||
        !projectId.trim() ||
        typeof prompt !== "string"
    ) {
        return Response.json(
        { success: false, message: "Projet ou consigne invalide." },
        { status: 400 },
        );
    }

    try {
        const response = await backendFetch(
            `/projects/${encodeURIComponent(projectId)}/tasks/generate`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt }),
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
