import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/admin-auth";
import { removeFiles } from "@/server/storage";

type Ctx = { params: Promise<{ id: string }> };

// Edit name, date or price
export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body)
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const data: { name?: string; date?: Date; price?: number } = {};
  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (!name)
      return NextResponse.json(
        { error: "Name can't be empty" },
        { status: 400 },
      );
    data.name = name;
  }
  if (body.date !== undefined) {
    const date = new Date(body.date);
    if (Number.isNaN(date.getTime())) {
      return NextResponse.json({ error: "Invalid date" }, { status: 400 });
    }
    data.date = date;
  }
  if (body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isInteger(price) || price < 0) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 });
    }
    data.price = price;
  }

  const exists = await prisma.event.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!exists)
    return NextResponse.json({ error: "Event not found" }, { status: 404 });

  await prisma.event.update({ where: { id }, data });
  return NextResponse.json({ ok: true });
}

// Delete the event, its photos and the stored files
export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;

  const photos = await prisma.photo.findMany({
    where: { eventId: id },
    select: { originalKey: true, previewKey: true },
  });
  try {
    await removeFiles(photos.flatMap((p) => [p.originalKey, p.previewKey]));
  } catch (err) {
    console.error("Could not remove some files from storage", err);
  }

  const result = await prisma.event.deleteMany({ where: { id } });
  if (result.count === 0) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
