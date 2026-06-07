import type { Calibration, CompositionLayer } from "@/lib/types";
import { PixiAtmosphereLayer } from "./PixiAtmosphereLayer";

interface PreviewCanvasProps {
  layers: CompositionLayer[];
  calibration: Required<Calibration>;
}

function getMaterialStyle(layer: CompositionLayer): string {
  const style = layer.params.style;
  return typeof style === "string" ? style : "aurora-fog";
}

export function PreviewCanvas({ layers, calibration }: PreviewCanvasProps) {
  const visibleLayerIds = new Set(layers.filter((layer) => layer.visible).map((layer) => layer.templateId));
  const materialLayers = layers.filter(
    (layer) => layer.visible && layer.templateId === "material-video"
  );

  return (
    <div className="preview-stage" aria-label="16:9 视频预览画布">
      {materialLayers.map((layer) => (
        <div
          aria-label="动态氛围背景素材"
          className="atmosphere-layer"
          data-style={getMaterialStyle(layer)}
          key={layer.id}
        >
          {layer.previewRenderer === "video-url" && layer.materialUrl ? (
            <video
              aria-label="上传视频背景素材"
              autoPlay
              className="media-background"
              loop
              muted
              playsInline
              src={layer.materialUrl}
            />
          ) : null}
          {layer.previewRenderer === "image-url" && layer.materialUrl ? (
            <div
              aria-label="上传图片背景素材"
              className="media-background image-background"
              role="img"
              style={{ backgroundImage: `url(${layer.materialUrl})` }}
            />
          ) : null}
          {layer.previewRenderer === "pixi-atmosphere" ? (
            <PixiAtmosphereLayer styleName={getMaterialStyle(layer)} />
          ) : null}
        </div>
      ))}
      {visibleLayerIds.has("combat-hud") ? <div className="hud-ring" /> : null}
      {visibleLayerIds.has("startup-scan") ? <div className="scan-line" /> : null}
      <div
        className="mecha-silhouette"
        style={{
          left: `${calibration.modelBounds.x * 100}%`,
          top: `${calibration.modelBounds.y * 100}%`,
          width: `${calibration.modelBounds.width * 100}%`,
          height: `${calibration.modelBounds.height * 100}%`
        }}
      />
      {visibleLayerIds.has("weapon-beam") ? (
        <div
          className="beam"
          style={{
            left: `${calibration.weaponAnchor.x * 100}%`,
            top: `${calibration.weaponAnchor.y * 100}%`
          }}
        />
      ) : null}
    </div>
  );
}
