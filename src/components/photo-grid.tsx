/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useState } from "react";

export type GalleryPhoto = { id: string; url: string; unlocked?: boolean };
export type UnlockConfig = { price: number; sessionId: string };

function Spinner() {
  return (
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
  );
}

export default function PhotoGrid({
  photos,
  unlock,
}: {
  photos: GalleryPhoto[];
  unlock?: UnlockConfig;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [paying, setPaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(
    () => new Set(photos.filter((p) => p.unlocked).map((p) => p.id)),
  );

  const show = useCallback((i: number | null) => {
    setOpen(i);
    setPaying(false);
    setError("");
  }, []);

  useEffect(() => {
    if (open === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") show(null);
      if (e.key === "ArrowRight") show(((open as number) + 1) % photos.length);
      if (e.key === "ArrowLeft")
        show(((open as number) - 1 + photos.length) % photos.length);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, photos.length, show]);

  async function unlockPhoto(photo: GalleryPhoto, withPayment: boolean) {
    if (!unlock) return;
    setBusy(true);
    setError("");
    try {
      if (withPayment) await new Promise((r) => setTimeout(r, 1200)); // pretend to charge
      const res = await fetch(`/api/photos/${photo.id}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: unlock.sessionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not unlock");
      setUnlockedIds((prev) => new Set(prev).add(photo.id));
      setPaying(false);
      window.location.assign(data.url); // starts the download
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  if (photos.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-neutral-500/40 p-8 text-center opacity-70">
        No photos yet. Check back soon.
      </p>
    );
  }

  // Bigger tiles when there are only a few photos, so the page doesn't look empty
  const single = photos.length === 1;
  const few = photos.length <= 2;
  const gridClass = single
    ? "grid-cols-1"
    : photos.length === 2
      ? "grid-cols-2"
      : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";

  const current = open !== null ? photos[open] : null;
  const isUnlocked = current ? unlockedIds.has(current.id) : false;
  const navBtn =
    "absolute top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-4 py-3 text-2xl text-white hover:bg-white/25";
  const actionBtn =
    "flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 font-medium text-white disabled:opacity-60";

  return (
    <>
      <div className={`grid gap-3 ${gridClass}`}>
        {photos.map((p, i) => (
          <button
            key={p.id}
            onClick={() => show(i)}
            className={`group relative w-full overflow-hidden rounded-xl bg-neutral-800 ${
              single
                ? "aspect-4/3 lg:aspect-auto lg:h-88"
                : few
                  ? "aspect-4/3"
                  : "aspect-square"
            }`}
          >
            <img
              src={p.url}
              alt="Event photo"
              loading="lazy"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            {unlock && (
              <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
                {unlockedIds.has(p.id) ? "✓ Unlocked" : "🔒"}
              </span>
            )}
          </button>
        ))}
      </div>

      {current && open !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => show(null)}
        >
          <button
            aria-label="Close"
            onClick={() => show(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 px-3 py-2 text-white hover:bg-white/25"
          >
            ✕
          </button>
          <button
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation();
              show((open - 1 + photos.length) % photos.length);
            }}
            className={`${navBtn} left-3`}
          >
            ‹
          </button>
          <img
            src={current.url}
            alt="Event photo"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[70vh] max-w-full rounded-lg object-contain"
          />
          <button
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation();
              show((open + 1) % photos.length);
            }}
            className={`${navBtn} right-3`}
          >
            ›
          </button>

          {unlock && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-x-0 bottom-0 bg-black/80 p-4"
            >
              <div className="mx-auto max-w-sm space-y-2 text-center text-white">
                {isUnlocked ? (
                  <button
                    onClick={() => unlockPhoto(current, false)}
                    disabled={busy}
                    className={actionBtn}
                  >
                    {busy && <Spinner />}
                    {busy ? "Preparing download..." : "Download clean photo"}
                  </button>
                ) : paying ? (
                  <>
                    <p className="text-sm opacity-80">
                      Demo checkout: no real payment is taken.
                    </p>
                    <button
                      onClick={() => unlockPhoto(current, true)}
                      disabled={busy}
                      className={actionBtn}
                    >
                      {busy && <Spinner />}
                      {busy
                        ? "Processing payment..."
                        : `Pay ${unlock.price} (demo)`}
                    </button>
                    <button
                      onClick={() => setPaying(false)}
                      disabled={busy}
                      className="w-full rounded-lg border border-white/30 py-2 text-sm disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button onClick={() => setPaying(true)} className={actionBtn}>
                    {unlock.price > 0
                      ? `Unlock for ${unlock.price}`
                      : "Unlock (free)"}
                  </button>
                )}
                {error && <p className="text-sm text-red-400">{error}</p>}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
