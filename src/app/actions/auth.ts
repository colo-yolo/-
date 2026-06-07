"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authStore } from "@/server/auth-store";
import { SESSION_COOKIE, shouldUseSecureCookies } from "@/server/http";

export async function loginOrRegisterAction(formData: FormData) {
  const intent = String(formData.get("intent") ?? "login");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (intent === "register") {
    await authStore.register(email, password);
  }

  const session = await authStore.login(email, password);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookies(),
    path: "/",
    maxAge: 60 * 60 * 24 * 14
  });

  redirect("/projects");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await authStore.logout(token);
  }

  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookies(),
    path: "/",
    maxAge: 0
  });

  redirect("/");
}
