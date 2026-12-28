import { NextResponse } from "next/server";
import { endAdminSession } from "@/server/admin-auth";

export async function POST() {
  await endAdminSession();
  return NextResponse.json({ ok: true });
}
