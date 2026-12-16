import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/auth";
import { getClientIp, hashIp } from "@/lib/security";
import { saveUploadedFile, type UploadKind } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kindParam = formData.get("kind");
    const altTextParam = formData.get("altText");

    if (!(file instanceof File)) {
      return jsonError("No file provided in form data.", 400);
    }

    const expectedKind: UploadKind =
      kindParam === "image" || kindParam === "pdf" ? kindParam : "any";
    const altText =
      typeof altTextParam === "string" ? altTextParam.trim() : undefined;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const asset = await saveUploadedFile({
      buffer,
      originalName: file.name || "upload",
      altText,
      expectedKind,
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPLOAD_MEDIA_ASSET",
      entity: "MediaAsset",
      entityId: asset.id,
      details: {
        mimeType: asset.mimeType,
        sizeBytes: asset.sizeBytes,
        storageProvider: asset.storageProvider,
      },
      ipAddress: hashIp(getClientIp(request)),
    });

    return jsonOk(asset, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
