import { backendFetch } from "@/lib/auth/backend-fetch";
import { forwardBackendResponse } from "@/lib/api/forward-response";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("query")?.trim() ?? "";

  if (query.length < 2) {
    return Response.json(
      { success: false, message: "Saisissez au moins deux caractères." },
      { status: 400 },
    );
  }

  return forwardBackendResponse(
    await backendFetch(`/users/search?query=${encodeURIComponent(query)}`),
  );
}
