import { handleAuthenticationRequest } from "@/lib/auth/auth-route";

export async function POST(request: Request) {
  return handleAuthenticationRequest(request, "/auth/register");
}
