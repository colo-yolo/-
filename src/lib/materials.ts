import type { MaterialAsset } from "./types";

export async function listCurrentUserMaterials(): Promise<MaterialAsset[]> {
  try {
    const { getCurrentUser } = await import("@/server/http");
    const { materialStore } = await import("@/server/material-store");
    const user = await getCurrentUser();

    if (!user) {
      return [];
    }

    return materialStore.listUserMaterials(user.id);
  } catch {
    return [];
  }
}
