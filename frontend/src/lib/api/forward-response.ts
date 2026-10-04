import "server-only";

import { NextResponse } from "next/server";

export async function forwardBackendResponse(
  response: Response,
): Promise<NextResponse> {
  const body = await response.text();
  const contentType =
    response.headers.get("content-type") ?? "application/json";

  return new NextResponse(body || null, {
    status: response.status,
    headers: { "Content-Type": contentType },
  });
}
