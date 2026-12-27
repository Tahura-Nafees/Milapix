import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { signedDownloadUrl } from "@/server/storage";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
  if (sessionId.length < 16 || sessionId.length > 64) {
    return NextResponse.json({ error: "Invalid session" }, { status: 400 });
  }

  const photo = await prisma.photo.findUnique({
    where: { id },
    select: { id: true, eventId: true, originalKey: true },
  });
  if (!photo)
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });

  // MOCK PAYMENT: always succeeds. A real version would verify a payment here first.
  await prisma.unlock.upsert({
    where: { photoId_sessionId: { photoId: photo.id, sessionId } },
    update: {},
    create: { eventId: photo.eventId, photoId: photo.id, sessionId },
  });

  try {
    const url = await signedDownloadUrl(
      photo.originalKey,
      `milapix-${photo.id.slice(0, 8)}.jpg`,
    );
    return NextResponse.json({ url });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Could not prepare download" },
      { status: 500 },
    );
  }
}
