import { backendFetch } from "@/lib/auth/backend-fetch";
import { forwardBackendResponse } from "@/lib/api/forward-response";

type Context = { params: Promise<{ projectId: string; taskId: string }> };

function backendPath(projectId: string, taskId: string) {
  return `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments`;
}

export async function GET(_request: Request, { params }: Context) {
  const { projectId, taskId } = await params;
  return forwardBackendResponse(await backendFetch(backendPath(projectId, taskId)));
}

export async function POST(request: Request, { params }: Context) {
  const { projectId, taskId } = await params;
  return forwardBackendResponse(
    await backendFetch(backendPath(projectId, taskId), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
    }),
  );
}
