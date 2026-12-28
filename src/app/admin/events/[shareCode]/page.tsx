/* eslint-disable @next/next/no-img-element */
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/server/db";
import { isAdmin } from "@/server/admin-auth";
import { getBaseUrl } from "@/server/base-url";
import { signedUrls } from "@/server/storage";
import CopyButton from "@/components/copy-button";
import EventSettings from "@/components/event-settings";
import PageLoading from "@/components/page-loading";
import PhotoManager from "@/components/photo-manager";

type Props = { params: Promise<{ shareCode: string }> };

export const metadata = { title: "Manage event" };

export default function ManagePage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoading label="Loading event..." />}>
      <Manage params={params} />
    </Suspense>
  );
}

async function Manage({ params }: Props) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { shareCode } = await params;

  const event = await prisma.event.findUnique({
    where: { shareCode },
    include: {
      photos: {
        orderBy: { createdAt: "desc" },
        select: { id: true, previewKey: true, faceEmbeddings: true },
      },
      _count: { select: { unlocks: true } },
    },
  });
  if (!event) notFound();

  const guestPath = `/events/${event.shareCode}`;
  const shareUrl = `${await getBaseUrl()}${guestPath}`;
  const [qr, urls] = await Promise.all([
    QRCode.toDataURL(shareUrl, { width: 320, margin: 2 }),
    signedUrls(event.photos.map((p) => p.previewKey)),
  ]);

  const photos = event.photos.map((p, i) => ({
    id: p.id,
    url: urls[i] ?? "",
    faces: Array.isArray(p.faceEmbeddings) ? p.faceEmbeddings.length : null,
  }));
  const totalFaces = photos.reduce((n, p) => n + (p.faces ?? 0), 0);
  const unprocessed = photos.filter((p) => p.faces === null).length;

  const stats = [
    { label: "Photos", value: photos.length },
    { label: "Faces found", value: totalFaces },
    { label: "Unlocks", value: event._count.unlocks },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Link href="/admin" className="text-sm underline opacity-70">
            ← All events
          </Link>
          <h1 className="text-2xl font-bold">{event.name}</h1>
          <p className="text-sm opacity-70">
            {event.date.toLocaleDateString("en-GB", {
              dateStyle: "long",
              timeZone: "UTC",
            })}{" "}
            · {event.price} per photo
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="min-w-24 rounded-xl border border-neutral-500/30 px-4 py-3 text-center"
            >
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-xs opacity-70">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <PhotoManager
          eventId={event.id}
          photos={photos}
          unprocessed={unprocessed}
        />

        <aside className="space-y-6">
          <section className="space-y-3 rounded-2xl border border-neutral-500/30 p-4">
            <h2 className="font-semibold">Share with players</h2>
            <img
              src={qr}
              alt="Event QR code"
              width={200}
              height={200}
              className="w-full max-w-50 rounded-lg"
            />
            <input
              readOnly
              value={shareUrl}
              className="w-full rounded-lg border border-neutral-400/40 bg-transparent px-3 py-2 text-sm"
              aria-label="Share link"
            />
            <div className="flex flex-wrap gap-2">
              <CopyButton path={guestPath} />
              <a
                href={qr}
                download={`milapix-${event.shareCode}.png`}
                className="press rounded-lg border border-neutral-400/40 px-3 py-1.5 text-sm font-medium"
              >
                Download QR
              </a>
              <Link
                href={guestPath}
                target="_blank"
                className="press rounded-lg border border-neutral-400/40 px-3 py-1.5 text-sm font-medium"
              >
                Open guest page
              </Link>
            </div>
          </section>

          <div className="rounded-2xl border border-neutral-500/30 p-4">
            <EventSettings
              id={event.id}
              name={event.name}
              date={event.date.toISOString().slice(0, 10)}
              price={event.price}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
