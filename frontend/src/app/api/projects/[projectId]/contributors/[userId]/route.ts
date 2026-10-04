import { backendFetch } from "@/lib/auth/backend-fetch";
import { forwardBackendResponse } from "@/lib/api/forward-response";

type Context = { params: Promise<{ projectId: string; userId: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const { projectId, userId } = await params;

  return forwardBackendResponse(
    await backendFetch(
      `/projects/${encodeURIComponent(projectId)}/contributors/${encodeURIComponent(userId)}`,
      { method: "DELETE" },
    ),
  );
}
