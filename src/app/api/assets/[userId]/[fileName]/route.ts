import { AssetUploadError, readUploadedAsset } from "@/server/assets";
import { getCurrentUser, jsonError } from "@/server/http";

interface AssetRouteProps {
  params: Promise<{
    userId: string;
    fileName: string;
  }>;
}

export async function GET(_request: Request, { params }: AssetRouteProps) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { userId, fileName } = await params;

  try {
    const asset = await readUploadedAsset(user.id, userId, fileName);

    return new Response(asset.bytes, {
      headers: {
        "content-type": asset.mimeType,
        "cache-control": "private, max-age=3600"
      }
    });
  } catch (error) {
    if (error instanceof AssetUploadError) {
      return jsonError(error.message, error.status);
    }

    throw error;
  }
}
