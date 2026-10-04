import { backendFetch } from "@/lib/auth/backend-fetch";
import { forwardBackendResponse } from "@/lib/api/forward-response";

export async function GET() {
  return forwardBackendResponse(await backendFetch("/projects"));
}

export async function POST(request: Request) {
  return forwardBackendResponse(
    await backendFetch("/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
    }),
  );
}
