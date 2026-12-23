import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db";

type Props = { params: Promise<{ shareCode: string }> };

export default function EventPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading event...</p>}>
      <EventDetails params={params} />
    </Suspense>
  );
}

async function EventDetails({ params }: Props) {
  const { shareCode } = await params;
  const event = await prisma.event.findUnique({ where: { shareCode } });
  if (!event) notFound();

  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-bold">{event.name}</h1>
      <p>{event.date.toDateString()}</p>
      <p>Price per photo: {event.price}</p>
    </div>
  );
}
