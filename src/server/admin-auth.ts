import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { connection, NextResponse } from "next/server";

const COOKIE = "milapix_admin";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // stay signed in for 7 days

function sign(value: string) {
  return createHmac("sha256", process.env.ADMIN_PASSWORD ?? "")
    .update(value)
    .digest("hex");
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  return !!expected && safeEqual(input, expected);
}

export async function startAdminSession() {
  const expires = String(Date.now() + MAX_AGE_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function endAdminSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  await connection();
  const [expires, signature] = token.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(expires));
}

// For API routes: returns an error response if not signed in, otherwise null.
export async function requireAdmin() {
  if (await isAdmin()) return null;
  return NextResponse.json({ error: "Please sign in again" }, { status: 401 });
}
