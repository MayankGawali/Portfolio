import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readLocalMediaFile } from "@/lib/storage";

export async function GET() {
  const resume = await prisma.resumeAsset.findFirst({
    where: { isPublished: true },
    orderBy: { updatedAt: "desc" },
  });

  if (!resume) {
    return NextResponse.json(
      { ok: false, error: "No published resume is currently available." },
      { status: 404 }
    );
  }

  const safeDownloadName =
    resume.fileName.replace(/[^a-zA-Z0-9._-]/g, "_") || "resume.pdf";

  if (resume.fileUrl.startsWith("/api/media/")) {
    const filename = resume.fileUrl.replace("/api/media/", "");
    const localFile = await readLocalMediaFile(filename);
    if (!localFile) {
      return NextResponse.json(
        { ok: false, error: "Resume file missing from storage." },
        { status: 404 }
      );
    }
    return new NextResponse(new Uint8Array(localFile.buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeDownloadName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
      },
    });
  }

  // Remote object storage (e.g. Supabase Storage)
  try {
    const remoteRes = await fetch(resume.fileUrl, { cache: "no-store" });
    if (!remoteRes.ok) {
      return NextResponse.json(
        { ok: false, error: "Unable to fetch resume from object storage." },
        { status: 502 }
      );
    }
    const arrayBuffer = await remoteRes.arrayBuffer();
    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeDownloadName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to retrieve resume document." },
      { status: 502 }
    );
  }
}
