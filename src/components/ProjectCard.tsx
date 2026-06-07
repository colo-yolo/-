import Link from "next/link";
import type { Project } from "@/lib/types";
import { SpecBadge } from "./SpecBadge";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="project-card">
      <div
        className="project-thumb"
        style={{ background: project.thumbnailGradient }}
        aria-hidden="true"
      />
      <h3>{project.name}</h3>
      <p className="lead" style={{ fontSize: 14, lineHeight: 1.55 }}>
        {project.description}
      </p>
      <div className="badge-row" style={{ marginBottom: 16 }}>
        <SpecBadge label="16:9" />
        <SpecBadge label={`${project.hologramProfile.resolutionWidth}x${project.hologramProfile.resolutionHeight}`} />
        <SpecBadge label={`${project.hologramProfile.fps}fps`} />
      </div>
      <div className="actions" style={{ marginTop: 0 }}>
        <Link className="button primary" href={`/projects/${project.id}/editor`}>
          打开编辑器
        </Link>
        <Link className="button" href={`/projects/${project.id}/export`}>
          导出
        </Link>
      </div>
    </article>
  );
}
