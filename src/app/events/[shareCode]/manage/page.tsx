/* eslint-disable @next/next/no-img-element */
import { Suspense } from "react";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/server/db";
import { signedUrls } from "@/server/storage";
import UploadForm from "@/components/upload-form";
import { connection } from "next/server";

type Props = { params: Promise<{ shareCode: string }> };

export default function ManagePage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Manage params={params} />
    </Suspense>
  );
}

async function Manage({ params }: Props) {
  await connection();
  const { shareCode } = await params;
  const event = await prisma.event.findUnique({
    where: { shareCode },
    include: { photos: { orderBy: { createdAt: "desc" } } },
  });
  if (!event) notFound();

  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL}/events/${event.shareCode}`;
  const [qr, urls] = await Promise.all([
    QRCode.toDataURL(shareUrl, { width: 300, margin: 2 }),
    signedUrls(event.photos.map((p) => p.previewKey)),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{event.name}</h1>
        <p className="text-sm opacity-70">{event.date.toDateString()}</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Share with players</h2>
        <input
          readOnly
          value={shareUrl}
          className="w-full rounded-lg border border-neutral-400/40 bg-transparent px-3 py-2 text-sm"
        />
        <img
          src={qr}
          alt="Event QR code"
          width={200}
          height={200}
          className="rounded-lg"
        />
        <a
          href={qr}
          download={`milapix-${event.shareCode}.png`}
          className="text-sm underline"
        >
          Download QR code
        </a>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
          Upload photos ({event.photos.length})
        </h2>
        <UploadForm eventId={event.id} />
      </section>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {urls.map((url, i) =>
          url ? (
            <img
              key={event.photos[i].id}
              src={url}
              alt=""
              className="rounded-lg"
            />
          ) : null,
        )}
      </section>
    </div>
  );
}
