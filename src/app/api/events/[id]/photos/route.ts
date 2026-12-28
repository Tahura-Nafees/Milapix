import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/admin-auth";
import { parseEmbeddings } from "@/server/embeddings";
import { uploadFile } from "@/server/storage";
import { makeOriginal, makePreview } from "@/server/watermark";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 4 * 1024 * 1024; // Vercel's request body limit is about 4.5 MB

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  const form = await req.formData();

  const file = form.get("file");
  if (!(file instanceof File) || !ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: "Upload a JPG, PNG or WebP image" },
      { status: 400 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image is too large" }, { status: 413 });
  }
  const embeddings = parseEmbeddings(form.get("embeddings"));

  const event = await prisma.event.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!event)
    return NextResponse.json({ error: "Event not found" }, { status: 404 });

  const photoId = randomUUID();
  const originalKey = `events/${id}/originals/${photoId}.jpg`;
  const previewKey = `events/${id}/previews/${photoId}.jpg`;

  try {
    const input = Buffer.from(await file.arrayBuffer());
    const [original, preview] = await Promise.all([
      makeOriginal(input),
      makePreview(input),
    ]);
    await uploadFile(originalKey, original);
    await uploadFile(previewKey, preview);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Could not process image" },
      { status: 500 },
    );
  }

  const photo = await prisma.photo.create({
    data: {
      id: photoId,
      eventId: id,
      originalKey,
      previewKey,
      ...(embeddings ? { faceEmbeddings: embeddings } : {}),
    },
  });
  return NextResponse.json(
    { id: photo.id, faces: embeddings ? embeddings.length : null },
    { status: 201 },
  );
}
