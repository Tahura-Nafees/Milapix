import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/server/db";
import PageLoading from "@/components/page-loading";

type Props = { params: Promise<{ shareCode: string }> };

export default function EventPage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoading label="Loading event..." />}>
      <EventDetails params={params} />
    </Suspense>
  );
}

async function EventDetails({ params }: Props) {
  await connection();
  const { shareCode } = await params;
  const event = await prisma.event.findUnique({
    where: { shareCode },
    select: {
      name: true,
      date: true,
      price: true,
      _count: { select: { photos: true } },
    },
  });
  if (!event) notFound();

  const date = event.date.toLocaleDateString("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const count = event._count.photos;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
      <section className="rounded-2xl bg-linear-to-br from-indigo-600 to-violet-700 p-8 text-white lg:p-10">
        <p className="text-sm opacity-80">{date}</p>
        <h1 className="mt-1 text-3xl font-bold lg:text-4xl">{event.name}</h1>
        <p className="mt-2 text-sm opacity-90">
          {count} photo{count === 1 ? "" : "s"} · {event.price} per photo
        </p>
        <Link
          href={`/events/${shareCode}/find`}
          className="press mt-6 inline-block rounded-lg bg-white px-5 py-2.5 font-medium text-indigo-700"
        >
          Find my photos with a selfie
        </Link>
      </section>

      <section className="space-y-4 rounded-2xl border border-neutral-500/30 p-6">
        <h2 className="text-lg font-semibold">How it works</h2>
        <ol className="list-inside list-decimal space-y-2 text-sm opacity-80">
          <li>Allow the camera and take one selfie.</li>
          <li>We show only the photos you appear in, with a watermark.</li>
          <li>Unlock the ones you want to download them clean.</li>
        </ol>
        <p className="text-xs opacity-60">
          Your selfie never leaves your device and is deleted right after
          matching. To protect everyone&apos;s privacy, the full gallery
          isn&apos;t shown here.
        </p>
      </section>
    </div>
  );
}
