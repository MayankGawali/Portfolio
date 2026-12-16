import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { inspectFileBuffer, type InspectedFile } from "@/lib/security";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_IMAGE_DIMENSION = 6000;

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");

export type UploadKind = "image" | "pdf" | "any";

export async function saveUploadedFile(params: {
  buffer: Buffer;
  originalName: string;
  altText?: string;
  expectedKind?: UploadKind;
}) {
  const inspected: InspectedFile | null = inspectFileBuffer(params.buffer);
  if (!inspected) {
    throw new Error(
      "Unsupported or corrupted file format. Allowed formats: PNG, JPEG, WebP, GIF, and PDF."
    );
  }

  const isPdf = inspected.mimeType === "application/pdf";
  if (params.expectedKind === "image" && isPdf) {
    throw new Error("Expected an image file (PNG, JPEG, WebP, or GIF).");
  }
  if (params.expectedKind === "pdf" && !isPdf) {
    throw new Error("Expected a valid PDF document.");
  }

  const maxBytes = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (params.buffer.byteLength > maxBytes) {
    throw new Error(
      `File exceeds maximum size of ${Math.round(maxBytes / (1024 * 1024))} MB.`
    );
  }

  if (!isPdf && (inspected.width || inspected.height)) {
    if (
      (inspected.width && inspected.width > MAX_IMAGE_DIMENSION) ||
      (inspected.height && inspected.height > MAX_IMAGE_DIMENSION)
    ) {
      throw new Error(
        `Image dimensions exceed maximum ${MAX_IMAGE_DIMENSION}x${MAX_IMAGE_DIMENSION}px.`
      );
    }
  }

  const safeId = randomUUID().replace(/-/g, "");
  const storedFilename = `${safeId}.${inspected.extension}`;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "portfolio-assets";

  let storageProvider: "SUPABASE" | "LOCAL" = "LOCAL";
  let storagePath = storedFilename;
  let publicUrl = `/api/media/${storedFilename}`;

  if (supabaseUrl && serviceKey) {
    const objectPath = `${isPdf ? "resumes" : "images"}/${storedFilename}`;
    const uploadEndpoint = `${supabaseUrl.replace(
      /\/$/,
      ""
    )}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath}`;

    const uploadRes = await fetch(uploadEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": inspected.mimeType,
        "x-upsert": "false",
      },
      body: new Uint8Array(params.buffer),
    });

    if (!uploadRes.ok) {
      const errText = await uploadRes.text().catch(() => "");
      throw new Error(
        `Supabase Storage upload failed (${uploadRes.status}): ${errText}`
      );
    }

    storageProvider = "SUPABASE";
    storagePath = objectPath;
    publicUrl = `${supabaseUrl.replace(
      /\/$/,
      ""
    )}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath}`;
  } else {
    await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    const fullPath = path.join(LOCAL_UPLOAD_DIR, storedFilename);
    await writeFile(fullPath, params.buffer);
  }

  const asset = await prisma.mediaAsset.create({
    data: {
      filename: storedFilename,
      originalName: params.originalName.slice(0, 180),
      mimeType: inspected.mimeType,
      sizeBytes: params.buffer.byteLength,
      width: inspected.width ?? null,
      height: inspected.height ?? null,
      storageProvider,
      storagePath,
      publicUrl,
      altText: params.altText?.slice(0, 240) ?? null,
    },
  });

  return asset;
}

export async function readLocalMediaFile(filename: string): Promise<{
  buffer: Buffer;
  mimeType: string;
  originalName: string;
} | null> {
  if (!/^[a-f0-9]+\.(png|jpg|webp|gif|pdf)$/i.test(filename)) {
    return null;
  }

  const asset = await prisma.mediaAsset.findUnique({
    where: { filename },
  });
  if (!asset || asset.storageProvider !== "LOCAL") {
    return null;
  }

  const fullPath = path.join(LOCAL_UPLOAD_DIR, path.basename(asset.storagePath));
  try {
    const buffer = await readFile(fullPath);
    return {
      buffer,
      mimeType: asset.mimeType,
      originalName: asset.originalName,
    };
  } catch {
    return null;
  }
}

export async function deleteLocalMediaFileIfUnused(filename: string) {
  if (!/^[a-f0-9]+\.(png|jpg|webp|gif|pdf)$/i.test(filename)) return;
  const fullPath = path.join(LOCAL_UPLOAD_DIR, path.basename(filename));
  await unlink(fullPath).catch(() => {});
}
