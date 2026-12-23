"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const input =
  "w-full rounded-lg border border-neutral-400/40 bg-transparent px-3 py-2 outline-none focus:border-indigo-500";

export default function NewEventPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const f = new FormData(e.currentTarget);

    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: f.get("name"),
        date: f.get("date"),
        price: Number(f.get("price")),
        password: f.get("password"),
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) return setError(data.error ?? "Something went wrong");
    router.push(`/events/${data.shareCode}/manage`);
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Create event</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input
          name="name"
          placeholder="Event name"
          required
          className={input}
        />
        <input name="date" type="date" required className={input} />
        <input
          name="price"
          type="number"
          min="0"
          step="1"
          placeholder="Price per photo"
          required
          className={input}
        />
        <input
          name="password"
          type="password"
          placeholder="Admin password"
          required
          className={input}
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white disabled:opacity-60"
        >
          {loading ? "Creating..." : "Create event"}
        </button>
      </form>
    </div>
  );
}
