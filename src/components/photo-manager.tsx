/* eslint-disable @next/next/no-img-element */
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { resizeImage } from "@/lib/resize-image";
import { describeFaces, loadFaceApi } from "@/lib/face";
import ConfirmDialog from "./confirm-dialog";
import Lightbox from "./lightbox";

export type ManagedPhoto = { id: string; url: string; faces: number | null };

function faceLabel(faces: number | null) {
  if (faces === null) return "⚠ not processed";
  if (faces === 0) return "no faces";
  return `${faces} face${faces === 1 ? "" : "s"}`;
}

export default function PhotoManager({
  eventId,
  photos,
  unprocessed,
}: {
  eventId: string;
  photos: ManagedPhoto[];
  unprocessed: number;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [viewIndex, setViewIndex] = useState<number | null>(null);

  async function modelsReady() {
    try {
      await loadFaceApi();
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  }

  async function uploadFiles(list: FileList | null) {
    const files = list ? Array.from(list) : [];
    if (fileRef.current) fileRef.current.value = ""; // lets you pick the same files again
    if (files.length === 0 || busy) return;

    setBusy(true);
    setStatus("Loading face detection (first time can take a while)...");
    const ready = await modelsReady();

    let done = 0;
    let failed = 0;
    let faces = 0;
    let noFaceData = 0;
    let note = "";
    setProgress({ done: 0, total: files.length });

    for (const file of files) {
      setStatus(`Uploading ${done + failed + 1} of ${files.length}...`);
      try {
        const resized = await resizeImage(file);
        const body = new FormData();
        body.set("file", resized);

        if (ready) {
          try {
            const embeddings = await describeFaces(resized);
            body.set("embeddings", JSON.stringify(embeddings));
            faces += embeddings.length;
          } catch (err) {
            console.error(err);
            noFaceData++;
          }
        } else {
          noFaceData++;
        }

        const res = await fetch(`/api/events/${eventId}/photos`, {
          method: "POST",
          body,
        });
        if (res.ok) done++;
        else {
          failed++;
          if (res.status === 401) {
            note = "Your session expired. Please sign in again.";
            break;
          }
        }
      } catch {
        failed++;
      }
      setProgress({ done: done + failed, total: files.length });
    }

    setBusy(false);
    setProgress(null);
    setStatus(
      [
        note,
        `Added ${done}${failed ? `, failed ${failed}` : ""}. Faces found: ${faces}.`,
        noFaceData > 0
          ? `${noFaceData} photo(s) need face processing; use the button above the grid.`
          : "",
      ]
        .filter(Boolean)
        .join(" "),
    );
    if (done > 0) router.refresh();
    if (note) router.push("/admin/login");
  }

  async function processPending() {
    if (busy) return;
    setBusy(true);
    setStatus("Loading face detection (first time can take a while)...");
    if (!(await modelsReady())) {
      setBusy(false);
      return setStatus(
        "Face detection couldn't load. Check your connection and try again.",
      );
    }

    try {
      const res = await fetch(`/api/events/${eventId}/pending`);
      if (res.status === 401) return router.push("/admin/login");
      const data = await res.json();
      const pending: { id: string; url: string }[] = data.photos ?? [];

      let done = 0;
      let failed = 0;
      setProgress({ done: 0, total: pending.length });
      for (const p of pending) {
        setStatus(`Processing ${done + failed + 1} of ${pending.length}...`);
        try {
          const blob = await (await fetch(p.url)).blob();
          const embeddings = await describeFaces(blob);
          const r = await fetch(`/api/photos/${p.id}/faces`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ embeddings }),
          });
          if (r.ok) done++;
          else failed++;
        } catch (err) {
          console.error(err);
          failed++;
        }
        setProgress({ done: done + failed, total: pending.length });
      }
      setStatus(`Processed ${done}${failed ? `, failed ${failed}` : ""}.`);
      router.refresh();
    } catch (err) {
      console.error(err);
      setStatus("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  async function removePhoto() {
    if (!confirmId) return;
    setDeleting(confirmId);
    try {
      const res = await fetch(`/api/photos/${confirmId}`, { method: "DELETE" });
      if (res.status === 401) return router.push("/admin/login");
      if (res.ok) {
        setViewIndex(null); // close the viewer if the photo was deleted from there
        router.refresh();
      } else setStatus("Could not delete the photo.");
    } catch {
      setStatus("Network problem. Please try again.");
    } finally {
      setDeleting(null);
      setConfirmId(null);
    }
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Photos ({photos.length})</h2>
      </div>

      {unprocessed > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/50 p-3 text-sm">
          <span>
            {unprocessed} photo{unprocessed === 1 ? " has" : "s have"} no face
            data yet, so players can&apos;t be matched to{" "}
            {unprocessed === 1 ? "it" : "them"}.
          </span>
          <button
            type="button"
            onClick={processPending}
            disabled={busy}
            className="rounded-lg bg-amber-600 px-3 py-1.5 font-medium text-white disabled:opacity-60"
          >
            Process faces
          </button>
        </div>
      )}

      {progress && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-500/30">
          <div
            className="h-full bg-indigo-500 transition-all"
            style={{
              width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%`,
            }}
          />
        </div>
      )}
      {status && <p className="text-sm">{status}</p>}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => uploadFiles(e.target.files)}
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-neutral-500/50 text-neutral-400 hover:border-indigo-500 hover:text-indigo-400 disabled:opacity-50"
        >
          <span className="text-4xl leading-none">+</span>
          <span className="text-sm">{busy ? "Working..." : "Add photos"}</span>
        </button>

        {photos.map((p, i) => (
          <div
            key={p.id}
            className={`group relative aspect-square overflow-hidden rounded-xl bg-neutral-800 ${
              deleting === p.id ? "opacity-40" : ""
            }`}
          >
            <button
              type="button"
              aria-label="View photo"
              onClick={() => setViewIndex(i)}
              className="absolute inset-0"
            >
              {p.url && (
                <img
                  src={p.url}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              )}
            </button>
            <span
              className={`absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-xs text-white ${
                p.faces === null ? "bg-amber-600" : "bg-black/60"
              }`}
            >
              {faceLabel(p.faces)}
            </span>
            <button
              type="button"
              aria-label="Delete photo"
              onClick={() => setConfirmId(p.id)}
              disabled={deleting === p.id || busy}
              className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-1 text-xs text-white hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {photos.length === 0 && (
        <p className="text-sm opacity-70">
          No photos yet. Use the + tile to add your first photos.
        </p>
      )}

      {viewIndex !== null && photos[viewIndex] && (
        <Lightbox
          photos={photos}
          index={viewIndex}
          onChange={setViewIndex}
          onClose={() => setViewIndex(null)}
        />
      )}

      <ConfirmDialog
        open={confirmId !== null}
        title="Delete this photo?"
        message="This removes the photo and its face data from the event. This can't be undone."
        confirmLabel="Delete photo"
        destructive
        busy={deleting !== null}
        onConfirm={removePhoto}
        onCancel={() => setConfirmId(null)}
      />
    </section>
  );
}
