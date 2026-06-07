import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { ExportSummary } from "@/components/export/ExportSummary";
import { getProject } from "@/lib/projects";

interface ExportPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

export default async function ExportPage({ params }: ExportPageProps) {
  const { projectId } = await params;
  const project = await getProject(projectId);

  if (!project) {
    notFound();
  }

  return (
    <main className="page">
      <AppHeader />
      <ExportSummary ffmpegAvailable={false} project={project} />
    </main>
  );
}
