import type { Calibration } from "@/lib/types";

interface ModelCalibrationPanelProps {
  calibration: Required<Calibration>;
}

export function ModelCalibrationPanel({ calibration }: ModelCalibrationPanelProps) {
  return (
    <section className="editor-panel">
      <h3>模型标定</h3>
      <div className="badge-row">
        <span className="badge">
          中心 {calibration.modelCenter.x}, {calibration.modelCenter.y}
        </span>
        <span className="badge">
          武器 {calibration.weaponAnchor.x}, {calibration.weaponAnchor.y}
        </span>
        <span className="badge">
          安全区 {calibration.safeArea.width} x {calibration.safeArea.height}
        </span>
      </div>
      <p className="lead" style={{ fontSize: 14, marginTop: 12 }}>
        MVP 使用手动锚点，互动型模板必须绑定中心点、脚底点或武器点。
      </p>
    </section>
  );
}
