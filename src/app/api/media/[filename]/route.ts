import { NextResponse, type NextRequest } from "next/server";
import { readLocalMediaFile } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const file = await readLocalMediaFile(filename);

  if (!file) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.mimeType,
      "Content-Disposition":
        file.mimeType === "application/pdf"
          ? `inline; filename="${file.originalName.replace(/[^a-zA-Z0-9._-]/g, "_")}"`
          : "inline",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
