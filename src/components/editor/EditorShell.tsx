import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import type { CompositionLayer, MaterialAsset, Project } from "@/lib/types";
import { EditorWorkspace } from "./EditorWorkspace";

interface EditorShellProps {
  project: Project;
  layers: CompositionLayer[];
  materials: MaterialAsset[];
}

export function EditorShell({ project, layers, materials }: EditorShellProps) {
  return (
    <main className="page">
      <AppHeader />
      <section className="editor-command-bar">
        <div className="editor-title-block">
          <span className="eyebrow">创作台</span>
          <div>
            <h1>{project.name}</h1>
            <p>{project.description}</p>
          </div>
        </div>
        <div className="actions editor-actions">
          <Link className="button" href={`/projects/${project.id}/export`}>
            预览导出
          </Link>
          <Link className="button primary" href="/projects/new">
            新建项目
          </Link>
        </div>
      </section>
      <EditorWorkspace project={project} layers={layers} materials={materials} />
    </main>
  );
}
