import { authStore } from "@/server/auth-store";
import { createSessionResponse, jsonError } from "@/server/http";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };

    if (!body.email || !body.password) {
      return jsonError("Email and password are required");
    }

    const session = await authStore.login(body.email, body.password);
    const user = await authStore.getUserBySession(session.token);

    return createSessionResponse({ user }, session.token);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Login failed", 401);
  }
}
