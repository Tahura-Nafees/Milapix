"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { resizeImage } from "@/lib/resize-image";
import { describeFaces, loadFaceApi } from "@/lib/face";

const input =
  "w-full rounded-lg border border-neutral-400/40 bg-transparent px-3 py-2 outline-none focus:border-indigo-500";

export default function UploadForm({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password") ?? "");
    const files = (data.getAll("photos") as File[]).filter((f) => f.size > 0);
    if (files.length === 0) return setStatus("Choose at least one photo");

    setBusy(true);
    let done = 0;
    let failed = 0;
    let faces = 0;
    let noFaceData = 0;
    let message = "";

    setStatus("Loading face detection (first time can take a while)...");
    let modelsReady = true;
    try {
      await loadFaceApi();
    } catch (err) {
      console.error(err);
      modelsReady = false;
    }

    for (const file of files) {
      setStatus(`Processing ${done + failed + 1} of ${files.length}...`);
      try {
        const resized = await resizeImage(file);
        const body = new FormData();
        body.set("password", password);
        body.set("file", resized);

        if (modelsReady) {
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
            message = "Wrong password.";
            break;
          }
        }
      } catch {
        failed++;
      }
    }

    setBusy(false);
    setStatus(
      [
        message,
        `Uploaded ${done}, failed ${failed}. Faces found: ${faces}.`,
        noFaceData > 0 ? `${noFaceData} photo(s) have no face data.` : "",
      ]
        .filter(Boolean)
        .join(" "),
    );
    if (done > 0) {
      form.reset();
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <input
        name="photos"
        type="file"
        accept="image/*"
        multiple
        className={input}
      />
      <input
        name="password"
        type="password"
        placeholder="Admin password"
        required
        className={input}
      />
      <button
        disabled={busy}
        className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white disabled:opacity-60"
      >
        {busy ? "Working..." : "Upload photos"}
      </button>
      {status && <p className="text-sm">{status}</p>}
    </form>
  );
}
