import { backendFetch } from "@/lib/auth/backend-fetch";
import { forwardBackendResponse } from "@/lib/api/forward-response";

type Context = { params: Promise<{ projectId: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { projectId } = await params;
  return forwardBackendResponse(
    await backendFetch(`/projects/${encodeURIComponent(projectId)}/tasks`),
  );
}

export async function POST(request: Request, { params }: Context) {
  const { projectId } = await params;

  return forwardBackendResponse(
    await backendFetch(`/projects/${encodeURIComponent(projectId)}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
    }),
  );
}
