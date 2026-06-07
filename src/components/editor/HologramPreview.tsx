import { getMirrorTransform } from "@/lib/hologram";
import type { HologramProfile } from "@/lib/types";

interface HologramPreviewProps {
  profile: HologramProfile;
}

export function HologramPreview({ profile }: HologramPreviewProps) {
  return (
    <div className="hologram-shell" aria-label="45 度亚克力全息模拟预览">
      <div
        className="hologram-plane"
        style={{
          transform: `${getMirrorTransform(profile.mirrorMode)} perspective(900px) rotateX(8deg)`,
          opacity: profile.brightnessFactor,
          filter: `contrast(${profile.contrastFactor})`
        }}
      />
      <div style={{ position: "absolute", color: "#c7f4ff", fontSize: 12, marginTop: 150 }}>
        45° 模拟 · {profile.mirrorMode} · 黑底阈值 {profile.blackThreshold}
      </div>
    </div>
  );
}
