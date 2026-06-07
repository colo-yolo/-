import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { ProjectCard } from "@/components/ProjectCard";
import { SpecBadge } from "@/components/SpecBadge";
import { listCurrentUserMaterials } from "@/lib/materials";
import { listProjects } from "@/lib/projects";
import type { MaterialAsset } from "@/lib/types";

function getMaterialStyle(material: MaterialAsset): string {
  const style = material.metadataJson.style;
  return typeof style === "string" ? style : material.tags?.[0] ?? "aurora-fog";
}

function formatDuration(durationMs?: number): string {
  return typeof durationMs === "number" ? `${(durationMs / 1000).toFixed(1)}s` : "草稿";
}

const operatorPresets = [
  { title: "机库冷光", description: "冷白灯带、低饱和背景、突出模型轮廓。" },
  { title: "扫描雾带", description: "柔和雾层和慢速扫描线，适合常驻展示。" },
  { title: "轻 HUD 锁定", description: "只保留关键线框和目标提示，避免遮挡主体。" }
];

export default async function HomePage() {
  const projects = await listProjects();
  const materials = await listCurrentUserMaterials();

  return (
    <main className="page">
      <AppHeader />
      <section className="home-workbench">
        <div className="panel hero-panel creator-home-panel">
          <span className="eyebrow">创作流</span>
          <h1>全息展示柜视频共创台</h1>
          <p className="lead">
            从项目、素材和 AI 氛围入口开始，围绕实体模型生成适合 45 度亚克力展示的动态背景。
          </p>
          <div className="actions">
            <Link className="button" href="/projects/new">
              新建云端项目
            </Link>
            <Link className="button primary" href="/projects/demo-rx-workbench/editor">
              打开演示项目
            </Link>
          </div>
          <div className="stat-grid">
            <div className="stat">
              <strong>{projects.length}</strong>
              <span>可打开项目</span>
            </div>
            <div className="stat">
              <strong>{materials.length}</strong>
              <span>我的素材</span>
            </div>
            <div className="stat">
              <strong>45°</strong>
              <span>全息预览</span>
            </div>
          </div>
        </div>
        <aside className="editor-panel ai-entry-card">
          <span className="eyebrow">AI 氛围入口</span>
          <h2>一句话生成动态背景</h2>
          <p className="lead" style={{ fontSize: 14 }}>
            当前 stub provider 可完整跑通生成、入库、添加背景流程；配置 live provider 后切换到 Seedance。
          </p>
          <div className="preset-card-grid">
            {operatorPresets.slice(0, 2).map((preset) => (
              <article className="preset-card" key={preset.title}>
                <strong>{preset.title}</strong>
                <span>{preset.description}</span>
              </article>
            ))}
          </div>
          <div className="badge-row">
            <SpecBadge label="Provider stub" />
            <SpecBadge label="自动入库" />
            <SpecBadge label="背景图层" />
          </div>
        </aside>
      </section>

      <section className="home-lanes">
        <div>
          <div className="section-label home-section-label">
            <span>最近项目</span>
            <small>继续编辑</small>
          </div>
          <div className="project-grid">
            {projects.slice(0, 2).map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
        <section className="editor-panel material-shelf">
          <div className="section-label">
            <span>我的素材</span>
            <small>{materials.length} 个</small>
          </div>
          <div className="home-material-grid">
            {materials.slice(0, 4).map((material) => (
              <article className="home-material-card" key={material.id}>
                <div
                  aria-hidden="true"
                  className="material-preview"
                  data-style={getMaterialStyle(material)}
                />
                <strong>{material.title}</strong>
                <span>{formatDuration(material.durationMs)} · {material.description}</span>
              </article>
            ))}
            {materials.length === 0 ? (
              <p className="lead" style={{ fontSize: 14 }}>
                生成的氛围背景会出现在这里。
              </p>
            ) : null}
          </div>
        </section>
        <section className="editor-panel preset-shelf">
          <div className="section-label">
            <span>运营预设</span>
            <small>轻量起步</small>
          </div>
          <div className="preset-card-grid">
            {operatorPresets.map((preset) => (
              <article className="preset-card" key={preset.title}>
                <strong>{preset.title}</strong>
                <span>{preset.description}</span>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
