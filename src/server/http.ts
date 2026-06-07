import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authStore } from "./auth-store";

export const SESSION_COOKIE = "holo_session";

export function shouldUseSecureCookies(): boolean {
  if (process.env.COOKIE_SECURE === "true") {
    return true;
  }

  if (process.env.COOKIE_SECURE === "false") {
    return false;
  }

  return process.env.NODE_ENV === "production";
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return undefined;
  }

  return authStore.getUserBySession(token);
}

export function createSessionResponse<T>(data: T, token: string, status = 200) {
  const response = jsonOk(data, status);
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookies(),
    path: "/",
    maxAge: 60 * 60 * 24 * 14
  });
  return response;
}

export function clearSessionResponse<T>(data: T) {
  const response = jsonOk(data);
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookies(),
    path: "/",
    maxAge: 0
  });
  return response;
}
