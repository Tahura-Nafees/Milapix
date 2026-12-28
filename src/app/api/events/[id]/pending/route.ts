import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/admin-auth";
import { signedUrls } from "@/server/storage";

// Photos that still have no face data, with a short-lived link to read each one
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;

  const photos = await prisma.photo.findMany({
    where: { eventId: id },
    select: { id: true, originalKey: true, faceEmbeddings: true },
  });
  const pending = photos.filter((p) => p.faceEmbeddings === null);
  const urls = await signedUrls(
    pending.map((p) => p.originalKey),
    900,
  );

  return NextResponse.json({
    photos: pending
      .map((p, i) => ({ id: p.id, url: urls[i] }))
      .filter((p) => p.url),
  });
}
