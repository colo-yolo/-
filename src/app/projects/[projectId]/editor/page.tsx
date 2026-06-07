import { notFound } from "next/navigation";
import { EditorShell } from "@/components/editor/EditorShell";
import { listCurrentUserMaterials } from "@/lib/materials";
import { getProject, getProjectLayers } from "@/lib/projects";

interface EditorPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function EditorPage({ params }: EditorPageProps) {
  const { projectId } = await params;
  const project = await getProject(projectId);

  if (!project) {
    notFound();
  }

  const layers = await getProjectLayers(project.id);
  const materials = await listCurrentUserMaterials();

  return <EditorShell layers={layers} materials={materials} project={project} />;
}
