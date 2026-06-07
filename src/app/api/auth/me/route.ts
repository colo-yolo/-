import { getCurrentUser, jsonError, jsonOk } from "@/server/http";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  return jsonOk({ user });
}
