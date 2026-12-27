"use client";

import { useEffect, useState } from "react";
import SelfieCapture from "./selfie-capture";
import PhotoGrid, { type GalleryPhoto } from "./photo-grid";
import { describeFaces, loadFaceApi } from "@/lib/face";

type Phase =
  | { name: "capture" }
  | { name: "matching"; message: string }
  | { name: "results"; photos: GalleryPhoto[]; total: number }
  | { name: "error"; message: string };

const secondary =
  "w-full rounded-lg border border-neutral-400/40 py-2.5 font-medium";

export default function FindPhotos({ eventId }: { eventId: string }) {
  const [phase, setPhase] = useState<Phase>({ name: "capture" });

  // Start downloading the face models while the person takes the selfie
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
      const debug = new URLSearchParams(window.location.search).has("debug");
      const res = await fetch(`/api/events/${eventId}/match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ embedding: faces[0], debug }),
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
      });
    } catch (err) {
      console.error(err);
      setPhase({
        name: "error",
        message: "Something went wrong while matching. Please try again.",
      });
    }
    // The selfie image isn't kept anywhere, so it is discarded here.
  }

  if (phase.name === "capture") return <SelfieCapture onConfirm={onSelfie} />;

  if (phase.name === "matching") {
    return (
      <div className="rounded-2xl border border-neutral-500/30 p-8 text-center">
        <span className="mx-auto mb-3 block h-6 w-6 animate-spin rounded-full border-2 border-neutral-400/40 border-t-indigo-500" />
        <p className="font-medium">{phase.message}</p>
        <p className="mt-2 text-sm opacity-70">
          The first time can take a little longer while face detection loads.
        </p>
      </div>
    );
  }

  if (phase.name === "error") {
    return (
      <div className="space-y-3 rounded-2xl border border-red-500/40 p-5">
        <p className="text-sm text-red-500">{phase.message}</p>
        <button
          onClick={() => setPhase({ name: "capture" })}
          className={secondary}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {phase.photos.length > 0 ? (
        <>
          <h2 className="text-lg font-semibold">
            We found {phase.photos.length} photo
            {phase.photos.length === 1 ? "" : "s"} of you
          </h2>
          <PhotoGrid photos={phase.photos} />
        </>
      ) : (
        <div className="space-y-2 rounded-2xl border border-neutral-500/30 p-6 text-center">
          <p className="font-medium">No matches found</p>
          <p className="text-sm opacity-70">
            {phase.total === 0
              ? "This event doesn't have photos yet. Check back soon."
              : "Try another selfie in good light, or check back after more photos are uploaded."}
          </p>
        </div>
      )}
      <button
        onClick={() => setPhase({ name: "capture" })}
        className={secondary}
      >
        Take another selfie
      </button>
    </div>
  );
}
