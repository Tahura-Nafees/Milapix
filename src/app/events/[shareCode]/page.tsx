import { Suspense } from "react";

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
  return <h1 className="text-2xl font-bold">Event: {shareCode}</h1>;
}
