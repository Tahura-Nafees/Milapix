import { NextResponse } from "next/server";
import { passwordMatches, startAdminSession } from "@/server/admin-auth";

export async function POST(req: Request) {
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD is not set on the server" },
      { status: 500 },
    );
  }
  const body = await req.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";

  if (!passwordMatches(password)) {
    await new Promise((r) => setTimeout(r, 600)); // slows down guessing
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }
  await startAdminSession();
  return NextResponse.json({ ok: true });
}
