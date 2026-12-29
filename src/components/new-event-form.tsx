"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const input =
  "w-full rounded-lg border border-neutral-400/40 bg-transparent px-3 py-2 outline-none focus:border-indigo-500";

export default function NewEventForm({ onCancel }: { onCancel?: () => void }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const f = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"),
          date: f.get("date"),
          price: Number(f.get("price")),
        }),
      });
      const data = await res.json();
      if (res.status === 401) return router.push("/admin/login");
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        setLoading(false);
        return;
      }
      router.push(`/admin/events/${data.shareCode}`);
    } catch {
      setError("Network problem. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block space-y-1">
        <span className="text-sm font-medium">Event name</span>
        <input
          name="name"
          placeholder="Girls football - Final"
          required
          className={input}
        />
      </label>
      <label className="block space-y-1">
        <span className="text-sm font-medium">Date</span>
        <input name="date" type="date" required className={input} />
      </label>
      <label className="block space-y-1">
        <span className="text-sm font-medium">Price per photo</span>
        <input
          name="price"
          type="number"
          min="0"
          step="1"
          defaultValue={500}
          required
          className={input}
        />
      </label>
      {error && (
        <p className="rounded-lg border border-red-500/40 px-3 py-2 text-sm text-red-500">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-neutral-400/40 px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}
          {loading ? "Creating..." : "Create event"}
        </button>
      </div>
    </form>
  );
}
