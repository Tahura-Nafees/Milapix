import Link from "next/link";
import JoinForm from "@/components/join-form";

const steps = [
  {
    title: "Open your event",
    text: "Scan the QR code or open the link the photographer shared.",
  },
  {
    title: "Take a selfie",
    text: "Your selfie stays on your device and is deleted after matching.",
  },
  {
    title: "Get your photos",
    text: "See only the photos you are in, then unlock the clean versions.",
  },
];

export default function Home() {
  return (
    <div className="grid items-center gap-10 py-4 lg:grid-cols-2 lg:gap-16 lg:py-12">
      <section className="space-y-6">
        <h1 className="text-4xl font-bold leading-tight lg:text-5xl">
          Find your event photos with a selfie
        </h1>
        <p className="max-w-md text-lg opacity-70">
          No scrolling through hundreds of pictures. Take one selfie and Milapix
          finds the photos you appear in.
        </p>
        <div className="max-w-md space-y-2">
          <h2 className="font-semibold">Have an event code?</h2>
          <JoinForm />
        </div>
        <p className="text-sm opacity-70">
          Are you the photographer?{" "}
          <Link href="/admin" className="underline">
            Sign in to manage your events
          </Link>
        </p>
      </section>

      <section className="space-y-5 rounded-2xl border border-neutral-500/30 p-6">
        <h2 className="text-lg font-semibold">How it works</h2>
        <ol className="space-y-5">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
                {i + 1}
              </span>
              <div>
                <p className="font-medium">{s.title}</p>
                <p className="text-sm opacity-70">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
