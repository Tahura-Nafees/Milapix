import Link from "next/link";

export default function Home() {
  return (
    <>
      <h1 className="text-3xl font-bold">Find your photos with a selfie</h1>
      <Link href="/events/new" className="mt-4 inline-block underline">
        Create an event
      </Link>
    </>
  );
}
