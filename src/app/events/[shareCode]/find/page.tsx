import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import FindPhotos from "@/components/find-photos";
import { connection } from "next/server";

type Props = { params: Promise<{ shareCode: string }> };

export default function FindPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Find params={params} />
    </Suspense>
  );
}

async function Find({ params }: Props) {
  await connection();
  const { shareCode } = await params;
  const event = await prisma.event.findUnique({
    where: { shareCode },
    select: { id: true, name: true },
  });
  if (!event) notFound();

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <Link
          href={`/events/${shareCode}`}
          className="text-sm underline opacity-70"
        >
          ← Back to event
        </Link>
        <h1 className="mt-2 text-2xl font-bold">Find your photos</h1>
        <p className="text-sm opacity-70">{event.name}</p>
      </div>
      <FindPhotos eventId={event.id} />
    </div>
  );
}
