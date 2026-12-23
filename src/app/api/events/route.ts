import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { makeShareCode } from "@/server/share-code";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || body.password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }

  const name = String(body.name ?? "").trim();
  const date = new Date(body.date);
  const price = Number(body.price);

  if (
    !name ||
    Number.isNaN(date.getTime()) ||
    !Number.isInteger(price) ||
    price < 0
  ) {
    return NextResponse.json(
      { error: "Invalid event details" },
      { status: 400 },
    );
  }

  const event = await prisma.event.create({
    data: { name, date, price, shareCode: makeShareCode() },
  });

  return NextResponse.json(
    { id: event.id, shareCode: event.shareCode },
    { status: 201 },
  );
}
