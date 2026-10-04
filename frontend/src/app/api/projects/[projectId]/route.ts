import { backendFetch } from "@/lib/auth/backend-fetch";
import { forwardBackendResponse } from "@/lib/api/forward-response";

type Context = { params: Promise<{ projectId: string }> };

export async function PUT(request: Request, { params }: Context) {
  const { projectId } = await params;

  return forwardBackendResponse(
    await backendFetch(`/projects/${encodeURIComponent(projectId)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
    }),
  );
}

export async function DELETE(_request: Request, { params }: Context) {
  const { projectId } = await params;

  return forwardBackendResponse(
    await backendFetch(`/projects/${encodeURIComponent(projectId)}`, {
      method: "DELETE",
    }),
  );
}
