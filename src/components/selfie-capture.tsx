/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Step = "consent" | "starting" | "live" | "captured" | "error";

const primary =
  "w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white disabled:opacity-50";
const secondary =
  "w-full rounded-lg border border-neutral-400/40 py-2.5 font-medium";

export default function SelfieCapture({
  onConfirm,
}: {
  onConfirm?: (selfie: HTMLCanvasElement) => void | Promise<void>;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [step, setStep] = useState<Step>("consent");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  // Turn the camera off if the person leaves the page
  useEffect(
    () => () => {
      stopCamera();
      canvasRef.current = null; // drop our reference to the selfie
    },
    [stopCamera],
  );

  async function startCamera() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        "The camera isn't available here. Use a modern browser over HTTPS.",
      );
      setStep("error");
      return;
    }
    setStep("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 720 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setStep("live");
    } catch (e) {
      stopCamera();
      const name = e instanceof DOMException ? e.name : "";
      setError(
        name === "NotAllowedError"
          ? "Camera permission was denied. Allow camera access in your browser settings, then try again."
          : name === "NotFoundError"
            ? "No camera was found on this device."
            : "Couldn't start the camera.",
      );
      setStep("error");
    }
  }

  function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    // Crop the centre square, so the result matches what the person saw
    const side = Math.min(video.videoWidth, video.videoHeight);
    const out = Math.min(side, 720);
    const canvas = document.createElement("canvas");
    canvas.width = out;
    canvas.height = out;
    canvas
      .getContext("2d")!
      .drawImage(
        video,
        (video.videoWidth - side) / 2,
        (video.videoHeight - side) / 2,
        side,
        side,
        0,
        0,
        out,
        out,
      );
    canvasRef.current = canvas;
    setPreview(canvas.toDataURL("image/jpeg", 0.9));
    stopCamera();
    setStep("captured");
  }

  function retake() {
    canvasRef.current = null;
    setPreview("");
    startCamera();
  }

  function nextPaint() {
    // Lets the browser draw the spinner before heavy work starts
    return new Promise<void>((resolve) =>
      requestAnimationFrame(() => setTimeout(resolve, 0)),
    );
  }

  async function confirm() {
    if (submitting || !canvasRef.current) return;
    setSubmitting(true);
    await nextPaint();
    try {
      await onConfirm?.(canvasRef.current);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {step === "consent" && (
        <div className="space-y-4 rounded-2xl border border-neutral-500/30 p-5">
          <h2 className="text-lg font-semibold">Before we start</h2>
          <p className="text-sm opacity-80">
            Milapix uses your camera to take one selfie and find the photos you
            appear in. Face data is sensitive, so here is how it works: your
            selfie image stays on your device and is discarded after matching.
            Only a numeric face signature is sent to compare against this
            event&apos;s photos, and it is not stored.
          </p>
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 h-4 w-4"
            />
            <span>
              I agree to use my camera and face for finding my photos.
            </span>
          </label>
          <button onClick={startCamera} disabled={!agreed} className={primary}>
            Allow camera
          </button>
        </div>
      )}

      {/* The video stays mounted so the stream can attach to it */}
      <div
        className={`relative mx-auto aspect-square w-[min(100%,45dvh)] overflow-hidden rounded-2xl bg-neutral-900 ${
          step === "live" || step === "starting" ? "" : "hidden"
        }`}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className="h-full w-full -scale-x-100 object-cover"
        />
        <div className="pointer-events-none absolute inset-x-[18%] inset-y-[8%] rounded-[50%] border-2 border-dashed border-white/70" />
        {step === "starting" && (
          <p className="absolute inset-0 flex items-center justify-center bg-black/60 text-white">
            Starting camera...
          </p>
        )}
      </div>

      {step === "live" && (
        <>
          <p className="text-center text-sm opacity-70">
            Face the light, take off sunglasses or a mask, and keep your face in
            the oval.
          </p>
          <button onClick={capture} className={primary}>
            Take selfie
          </button>
        </>
      )}

      {step === "captured" && (
        <>
          <div className="mx-auto aspect-square w-[min(100%,45dvh)] overflow-hidden rounded-2xl bg-neutral-900">
            <img
              src={preview}
              alt="Your selfie"
              className="h-full w-full -scale-x-100 object-cover"
            />
          </div>
          <button
            onClick={confirm}
            disabled={submitting}
            className={`${primary} flex items-center justify-center gap-2`}
          >
            {submitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            {submitting ? "Finding your photos..." : "Use this selfie"}
          </button>
          <button
            onClick={retake}
            disabled={submitting}
            className={`${secondary} disabled:opacity-50`}
          >
            Retake
          </button>
        </>
      )}

      {step === "error" && (
        <div className="space-y-3 rounded-2xl border border-red-500/40 p-5">
          <p className="text-sm text-red-500">{error}</p>
          <button onClick={startCamera} className={secondary}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
