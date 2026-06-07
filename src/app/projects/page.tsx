import { AppHeader } from "@/components/AppHeader";
import { ProjectCard } from "@/components/ProjectCard";
import { listCurrentUserProjects, listDemoProjects } from "@/lib/projects";

export default async function ProjectsPage() {
  const userProjects = await listCurrentUserProjects();
  const projects = userProjects.length > 0 ? userProjects : await listDemoProjects();

  return (
    <main className="page">
      <AppHeader />
      <section className="panel hero-panel" style={{ minHeight: "auto", marginBottom: 18 }}>
        <span className="eyebrow">云端项目工作台</span>
        <h1>最近编辑的全息视频项目。</h1>
        <p className="lead">
          登录后显示本地持久化的用户项目；未登录或暂无项目时显示演示项目，方便直接进入编辑器。
        </p>
      </section>
      <section className="project-grid">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </section>
    </main>
  );
}
