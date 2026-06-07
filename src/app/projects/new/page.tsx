import Link from "next/link";
import { createProjectAction } from "@/app/actions/projects";
import { AppHeader } from "@/components/AppHeader";
import { SpecBadge } from "@/components/SpecBadge";

export default function NewProjectPage() {
  return (
    <main className="page">
      <AppHeader />
      <section className="hero-grid">
        <div className="panel hero-panel">
          <span className="eyebrow">新建横屏 16:9 项目</span>
          <h1>先确定展示柜参数，再进入模型标定和模板创作。</h1>
          <p className="lead">
            MVP 默认横屏 1920x1080、30fps、45 度亚克力、水平镜像、黑底高对比。模型锚点采用手动标定。
          </p>
          <div className="badge-row">
            <SpecBadge label="1920x1080" />
            <SpecBadge label="30fps" />
            <SpecBadge label="45°" />
            <SpecBadge label="水平镜像" />
          </div>
        </div>
        <form action={createProjectAction} className="editor-panel form-grid">
          <h2>项目参数</h2>
          <div className="field">
            <label htmlFor="name">项目名称</label>
            <input id="name" name="name" defaultValue="白蓝红机甲启动展示" required />
          </div>
          <div className="field">
            <label htmlFor="screen">屏幕分辨率</label>
            <input id="screen" name="screen" defaultValue="1920 x 1080" />
          </div>
          <div className="field">
            <label htmlFor="cabinet">展示柜尺寸</label>
            <input id="cabinet" name="cabinet" defaultValue="600mm x 360mm x 300mm" />
          </div>
          <div className="field">
            <label htmlFor="model">模型描述</label>
            <input id="description" name="description" defaultValue="明亮机甲，右手武器锚点" />
          </div>
          <button className="button primary" type="submit">
            创建云端项目并进入编辑器
          </button>
          <Link className="button" href="/projects/demo-rx-workbench/editor">
            只打开演示项目
          </Link>
        </form>
      </section>
    </main>
  );
}
