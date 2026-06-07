"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/http";
import { projectStore } from "@/server/project-store";

export async function createProjectAction(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const project = await projectStore.createProject(user.id, {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? "")
  });

  redirect(`/projects/${project.id}/editor`);
}
