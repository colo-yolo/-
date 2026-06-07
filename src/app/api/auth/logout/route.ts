import { cookies } from "next/headers";
import { authStore } from "@/server/auth-store";
import { clearSessionResponse, SESSION_COOKIE } from "@/server/http";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await authStore.logout(token);
  }

  return clearSessionResponse({ loggedOut: true });
}
