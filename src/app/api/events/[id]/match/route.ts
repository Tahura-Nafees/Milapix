import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { signedUrls } from "@/server/storage";
import { bestDistance, DEFAULT_THRESHOLD } from "@/server/matching";

function isEmbedding(v: unknown): v is number[] {
  return (
    Array.isArray(v) &&
    v.length === 128 &&
    v.every((n) => typeof n === "number" && Number.isFinite(n))
  );
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body || !isEmbedding(body.embedding)) {
    return NextResponse.json({ error: "Invalid face data" }, { status: 400 });
  }
  const selfie: number[] = body.embedding;
  const sessionId =
    typeof body.sessionId === "string" &&
    body.sessionId.length >= 16 &&
    body.sessionId.length <= 64
      ? body.sessionId
      : "";
  const threshold = Number(process.env.MATCH_THRESHOLD ?? DEFAULT_THRESHOLD);

  const event = await prisma.event.findUnique({
    where: { id },
    select: { id: true, price: true },
  });
  if (!event)
    return NextResponse.json({ error: "Event not found" }, { status: 404 });

  const photos = await prisma.photo.findMany({
    where: { eventId: id },
    select: { id: true, previewKey: true, faceEmbeddings: true },
  });

  const scored = photos
    .flatMap((p) => {
      const faces = p.faceEmbeddings as unknown as number[][] | null;
      if (!faces || faces.length === 0) return [];
      return [
        {
          id: p.id,
          previewKey: p.previewKey,
          distance: bestDistance(selfie, faces),
        },
      ];
    })
    .sort((a, b) => a.distance - b.distance);

  const matched = scored.filter((s) => s.distance <= threshold);

  const unlockedRows = sessionId
    ? await prisma.unlock.findMany({
        where: { eventId: id, sessionId },
        select: { photoId: true },
      })
    : [];
  const unlockedIds = new Set(unlockedRows.map((u) => u.photoId));

  const urls = await signedUrls(matched.map((m) => m.previewKey));
  const matches = matched
    .map((m, i) => ({
      id: m.id,
      url: urls[i],
      unlocked: unlockedIds.has(m.id),
      distance: Math.round(m.distance * 1000) / 1000,
    }))
    .filter((m) => m.url);

  const result: Record<string, unknown> = {
    matches,
    totalPhotos: photos.length,
    price: event.price,
  };

  if (body.debug === true && process.env.NODE_ENV !== "production") {
    result.debug = {
      threshold,
      nearest: scored.slice(0, 10).map((s) => ({
        photoId: s.id,
        distance: Math.round(s.distance * 1000) / 1000,
      })),
    };
  }

  return NextResponse.json(result);
}
