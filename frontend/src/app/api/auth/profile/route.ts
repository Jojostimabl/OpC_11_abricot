import { backendFetch } from "@/lib/auth/backend-fetch";
import { forwardBackendResponse } from "@/lib/api/forward-response";

export async function GET() {
  return forwardBackendResponse(await backendFetch("/auth/profile"));
}

export async function PUT(request: Request) {
  return forwardBackendResponse(
    await backendFetch("/auth/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
    }),
  );
}
