import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/server/db";
import PageLoading from "@/components/page-loading";

type Props = { params: Promise<{ shareCode: string }> };

const steps = [
  {
    title: "Take a selfie",
    text: "Allow the camera and take one quick selfie.",
  },
  {
    title: "See your photos",
    text: "We show only the photos you appear in, with a watermark.",
  },
  {
    title: "Unlock and download",
    text: "Unlock the ones you want to get them without the watermark.",
  },
];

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
    <div className="flex flex-col justify-center gap-8 lg:min-h-[calc(100dvh-13rem)]">
      <section className="rounded-3xl bg-linear-to-br from-indigo-600 to-violet-700 p-8 text-white sm:p-12">
        <p className="text-sm opacity-80">{date}</p>
        <h1 className="mt-2 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
          {event.name}
        </h1>
        <div className="mt-5 flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-white/15 px-3 py-1">
            {count} photo{count === 1 ? "" : "s"}
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1">
            {event.price} per photo
          </span>
        </div>
        <p className="mt-6 max-w-xl text-lg opacity-90">
          Take one selfie and we&apos;ll find the photos you&apos;re in.
        </p>
        <Link
          href={`/events/${shareCode}/find`}
          className="press mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700"
        >
          Find my photos with a selfie
        </Link>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <div
            key={s.title}
            className="rounded-2xl border border-neutral-500/30 p-5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
              {i + 1}
            </span>
            <p className="mt-3 font-semibold">{s.title}</p>
            <p className="mt-1 text-sm opacity-70">{s.text}</p>
          </div>
        ))}
      </section>

      <p className="text-xs opacity-60">
        Your selfie never leaves your device and is deleted right after
        matching. To protect everyone&apos;s privacy, the full gallery
        isn&apos;t shown here.
      </p>
    </div>
  );
}
