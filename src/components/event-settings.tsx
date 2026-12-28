"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ConfirmDialog from "./confirm-dialog";

const input =
  "w-full rounded-lg border border-neutral-400/40 bg-transparent px-3 py-2 outline-none focus:border-indigo-500";

type Props = { id: string; name: string; date: string; price: number };

export default function EventSettings({ id, name, date, price }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setSaving(true);
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"),
          date: f.get("date"),
          price: Number(f.get("price")),
        }),
      });
      const data = await res.json();
      if (res.status === 401) return router.push("/admin/login");
      setMessage(res.ok ? "Saved ✓" : (data.error ?? "Could not save"));
      if (res.ok) router.refresh();
    } catch {
      setMessage("Network problem. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (res.status === 401) return router.push("/admin/login");
      if (!res.ok) {
        setMessage("Could not delete the event.");
        setDeleting(false);
        setConfirmOpen(false);
        return;
      }
      router.push("/admin"); // the popup stays (busy) until the page changes
      router.refresh();
    } catch {
      setMessage("Network problem. Please try again.");
      setDeleting(false);
      setConfirmOpen(false);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">Event settings</h2>
      <form onSubmit={save} className="space-y-3">
        <input
          name="name"
          defaultValue={name}
          required
          className={input}
          aria-label="Event name"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            name="date"
            type="date"
            defaultValue={date}
            required
            className={input}
            aria-label="Date"
          />
          <input
            name="price"
            type="number"
            min="0"
            step="1"
            defaultValue={price}
            required
            className={input}
            aria-label="Price per photo"
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
          {message && <span className="text-sm">{message}</span>}
        </div>
      </form>

      <div className="rounded-xl border border-red-500/40 p-4">
        <p className="text-sm font-medium text-red-500">Danger zone</p>
        <p className="mt-1 text-sm opacity-70">
          Deleting an event removes all of its photos and face data.
        </p>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={deleting}
          className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Delete event
        </button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this event?"
        message={
          <>
            <strong>{name}</strong> and all of its photos and face data will be
            permanently removed. This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete event"
        destructive
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
}
