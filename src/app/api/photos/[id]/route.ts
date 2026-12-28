import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/admin-auth";
import { removeFiles } from "@/server/storage";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;

  const photo = await prisma.photo.findUnique({
    where: { id },
    select: { originalKey: true, previewKey: true },
  });
  if (!photo)
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });

  try {
    await removeFiles([photo.originalKey, photo.previewKey]);
  } catch (err) {
    console.error("Could not remove files from storage", err);
  }
  await prisma.photo.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
