import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { signedUrls } from "@/server/storage";
import PhotoGrid from "@/components/photo-grid";
import Link from "next/link";
import { connection } from "next/server";

type Props = { params: Promise<{ shareCode: string }> };

export default function EventPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading event...</p>}>
      <EventDetails params={params} />
    </Suspense>
  );
}

async function EventDetails({ params }: Props) {
  await connection();
  const { shareCode } = await params;
  const event = await prisma.event.findUnique({
    where: { shareCode },
    include: { photos: { orderBy: { createdAt: "desc" } } },
  });
  if (!event) notFound();

  const urls = await signedUrls(event.photos.map((p) => p.previewKey));
  const photos = event.photos
    .map((p, i) => ({ id: p.id, url: urls[i] }))
    .filter((p) => p.url);

  const date = event.date.toLocaleDateString("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-linear-to-br from-indigo-600 to-violet-700 p-6 text-white">
        <p className="text-sm opacity-80">{date}</p>
        <h1 className="mt-1 text-3xl font-bold">{event.name}</h1>
        <p className="mt-2 text-sm opacity-90">
          {photos.length} photos · {event.price} per photo
        </p>
        <Link
          href={`/events/${event.shareCode}/find`}
          className="press mt-4 inline-block rounded-lg bg-white px-4 py-2 font-medium text-indigo-700"
        >
          Find my photos
        </Link>
      </section>

      <PhotoGrid photos={photos} />
    </div>
  );
}
