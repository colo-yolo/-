import type { Project } from "@/lib/types";

interface ExportSummaryProps {
  project: Project;
  ffmpegAvailable: boolean;
}

export function ExportSummary({ project, ffmpegAvailable }: ExportSummaryProps) {
  const profile = project.hologramProfile;

  return (
    <section className="hero-grid">
      <div className="panel hero-panel">
        <span className="eyebrow">导出预检</span>
        <h1>MP4/H.264 横屏导出参数。</h1>
        <p className="lead">
          当前 MVP Foundation 展示导出设置和任务入口。真实 FFmpeg Worker 将在下一阶段接入。
        </p>
        <div className="stat-grid">
          <div className="stat">
            <strong>{profile.resolutionWidth}x{profile.resolutionHeight}</strong>
            <span>横屏 16:9</span>
          </div>
          <div className="stat">
            <strong>{profile.fps}fps</strong>
            <span>默认帧率</span>
          </div>
          <div className="stat">
            <strong>{profile.mirrorMode}</strong>
            <span>镜像模式</span>
          </div>
        </div>
      </div>
      <aside className="stack">
        <div className="editor-panel">
          <h2>导出依赖</h2>
          <p className="lead" style={{ fontSize: 15 }}>
            FFmpeg 状态：{ffmpegAvailable ? "可用" : "当前环境未检测到 ffmpeg 命令"}。
          </p>
          <p className="lead" style={{ fontSize: 15 }}>
            目标编码：MP4 容器、H.264 视频编码、yuv420p 像素格式、黑底高对比。
          </p>
        </div>
        <div className="editor-panel">
          <h2>安全提示</h2>
          <p className="lead" style={{ fontSize: 15 }}>
            请使用自有模型照片、自有素材或授权素材。平台默认模板只使用通用机甲科幻视觉元素。
          </p>
        </div>
      </aside>
    </section>
  );
}
