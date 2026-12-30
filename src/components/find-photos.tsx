"use client";

import { useEffect, useState } from "react";
import SelfieCapture from "./selfie-capture";
import PhotoGrid, { type GalleryPhoto } from "./photo-grid";
import { describeFaces, loadFaceApi } from "@/lib/face";
import { getSessionId } from "@/lib/session";

type Phase =
  | { name: "capture" }
  | { name: "matching"; message: string }
  | {
      name: "results";
      photos: GalleryPhoto[];
      total: number;
      price: number;
      sessionId: string;
    }
  | { name: "error"; message: string };

const secondary =
  "w-full rounded-lg border border-neutral-400/40 py-2.5 font-medium";

function Split({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-start lg:gap-12">
      <div>{children}</div>
      <aside className="space-y-4 rounded-2xl border border-neutral-500/30 p-5 text-sm lg:order-first">
        <h2 className="font-semibold">Tips for a good match</h2>
        <ul className="list-inside list-disc space-y-1 opacity-80">
          <li>Face a window or a light, not a bright background.</li>
          <li>Take off sunglasses, a mask or a hat brim.</li>
          <li>Only you in the frame, looking at the camera.</li>
        </ul>
        <h2 className="pt-2 font-semibold">Your privacy</h2>
        <p className="opacity-80">
          Your selfie stays on your device and is deleted after matching. Only a
          numeric face signature is compared against this event&apos;s photos,
          and it is never stored.
        </p>
      </aside>
    </div>
  );
}

function InfoItem({
  icon,
  title,
  text,
}: {
  icon: string;
  title: string;
  text: string;
}) {
  return (
    <div className="flex gap-3">
      <span className="text-xl">{icon}</span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-0.5 text-sm opacity-70">{text}</p>
      </div>
    </div>
  );
}

export default function FindPhotos({ eventId }: { eventId: string }) {
  const [phase, setPhase] = useState<Phase>({ name: "capture" });

  useEffect(() => {
    loadFaceApi().catch(() => {});
  }, []);

  async function onSelfie(canvas: HTMLCanvasElement) {
    setPhase({ name: "matching", message: "Preparing face detection..." });
    try {
      const faces = await describeFaces(canvas);
      if (faces.length === 0) {
        return setPhase({
          name: "error",
          message:
            "We couldn't see a face. Retake the selfie in good light, facing the camera.",
        });
      }
      if (faces.length > 1) {
        return setPhase({
          name: "error",
          message:
            "We saw more than one face. Retake the selfie with only you in it.",
        });
      }

      setPhase({ name: "matching", message: "Finding your photos..." });
      const sessionId = getSessionId();
      const debug = new URLSearchParams(window.location.search).has("debug");
      const res = await fetch(`/api/events/${eventId}/match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ embedding: faces[0], sessionId, debug }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Matching failed");

      if (data.debug) {
        console.log("match threshold:", data.debug.threshold);
        console.table(data.debug.nearest);
      }
      setPhase({
        name: "results",
        photos: data.matches,
        total: data.totalPhotos,
        price: data.price,
        sessionId,
      });
    } catch (err) {
      console.error(err);
      setPhase({
        name: "error",
        message: "Something went wrong while matching. Please try again.",
      });
    } finally {
      // Delete the selfie: empty the canvas so no image data is left in memory
      canvas.width = 0;
      canvas.height = 0;
    }
  }

  if (phase.name === "capture") {
    return (
      <Split>
        <SelfieCapture onConfirm={onSelfie} />
      </Split>
    );
  }

  if (phase.name === "matching") {
    return (
      <Split>
        <div className="rounded-2xl border border-neutral-500/30 p-8 text-center">
          <span className="mx-auto mb-3 block h-6 w-6 animate-spin rounded-full border-2 border-neutral-400/40 border-t-indigo-500" />
          <p className="font-medium">{phase.message}</p>
          <p className="mt-2 text-sm opacity-70">
            The first time can take a little longer while face detection loads.
          </p>
        </div>
      </Split>
    );
  }

  if (phase.name === "error") {
    return (
      <Split>
        <div className="space-y-3 rounded-2xl border border-red-500/40 p-5">
          <p className="text-sm text-red-500">{phase.message}</p>
          <button
            onClick={() => setPhase({ name: "capture" })}
            className={secondary}
          >
            Try again
          </button>
        </div>
      </Split>
    );
  }

  if (phase.photos.length === 0) {
    const empty = phase.total === 0;
    return (
      <Split>
        <div className="space-y-5 rounded-2xl border border-neutral-500/30 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600/10 text-2xl">
            🔍
          </div>
          <div>
            <h2 className="text-xl font-semibold">
              {empty ? "No photos in this event yet" : "No matches found"}
            </h2>
            <p className="mt-1 text-sm opacity-70">
              {empty
                ? "The photographer hasn't uploaded any photos yet. Check back soon."
                : "We couldn't find a photo that matches your selfie. The photographer may not have uploaded yours yet, or the light was tricky."}
            </p>
          </div>
          <p className="text-xs opacity-60">✓ Your selfie has been deleted.</p>
          <button
            onClick={() => setPhase({ name: "capture" })}
            className={secondary}
          >
            Take another selfie
          </button>
        </div>
      </Split>
    );
  }

  const count = phase.photos.length;
  const unlock = { price: phase.price, sessionId: phase.sessionId };
  const info = [
    {
      icon: "🔒",
      title: "Watermarked previews",
      text: "Tap a photo to unlock the clean version.",
    },
    {
      icon: "💳",
      title: `${phase.price} per photo`,
      text: "Demo checkout, no real payment is taken.",
    },
    {
      icon: "✓",
      title: "Selfie deleted",
      text: "Your selfie has been deleted.",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">
            We found {count} photo{count === 1 ? "" : "s"} of you
          </h2>
          <p className="mt-1 text-sm opacity-70">
            Tap a photo to see it bigger and unlock the clean version.
          </p>
        </div>
        <button
          onClick={() => setPhase({ name: "capture" })}
          className="rounded-lg border border-neutral-400/40 px-4 py-2 text-sm font-medium"
        >
          Take another selfie
        </button>
      </div>

      {count === 1 ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-6 rounded-2xl border border-neutral-500/30 p-6 lg:h-88">
            {info.map((i) => (
              <InfoItem key={i.title} {...i} />
            ))}
          </div>
          <PhotoGrid photos={phase.photos} unlock={unlock} />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {info.map((i) => (
              <div
                key={i.title}
                className="rounded-2xl border border-neutral-500/30 p-5"
              >
                <InfoItem {...i} />
              </div>
            ))}
          </div>
          <PhotoGrid photos={phase.photos} unlock={unlock} />
        </>
      )}
    </div>
  );
}
