"use client";

import { useState } from "react";
import SelfieCapture from "./selfie-capture";

export default function FindPhotos() {
  const [selfie, setSelfie] = useState<HTMLCanvasElement | null>(null);

  if (!selfie) return <SelfieCapture onConfirm={setSelfie} />;

  return (
    <div className="space-y-3 rounded-2xl border border-neutral-500/30 p-6">
      <p className="font-medium">Selfie ready ✓</p>
      <p className="text-sm opacity-70">
        Face matching comes in the next step.
      </p>
      <button onClick={() => setSelfie(null)} className="text-sm underline">
        Take another
      </button>
    </div>
  );
}
