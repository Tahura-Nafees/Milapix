import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/admin-auth";
import { isEmbeddingList } from "@/server/embeddings";

// Saves face data for a photo that was uploaded without it
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => null);

  if (!body || !isEmbeddingList(body.embeddings)) {
    return NextResponse.json({ error: "Invalid face data" }, { status: 400 });
  }
  const result = await prisma.photo.updateMany({
    where: { id },
    data: { faceEmbeddings: body.embeddings },
  });
  if (result.count === 0) {
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, faces: body.embeddings.length });
}
