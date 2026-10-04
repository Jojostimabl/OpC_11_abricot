import { backendFetch } from "@/lib/auth/backend-fetch";
import { forwardBackendResponse } from "@/lib/api/forward-response";

type Context = { params: Promise<{ projectId: string; taskId: string }> };

export async function PUT(request: Request, { params }: Context) {
  const { projectId, taskId } = await params;

  return forwardBackendResponse(
    await backendFetch(
      `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: await request.text(),
      },
    ),
  );
}

export async function DELETE(_request: Request, { params }: Context) {
  const { projectId, taskId } = await params;

  return forwardBackendResponse(
    await backendFetch(
      `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
      { method: "DELETE" },
    ),
  );
}
