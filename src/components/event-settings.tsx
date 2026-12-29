"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ConfirmDialog from "./confirm-dialog";
import Modal from "./modal";

const input =
  "w-full rounded-lg border border-neutral-400/40 bg-transparent px-3 py-2 outline-none focus:border-indigo-500";

type Props = { id: string; name: string; date: string; price: number };

export default function EventSettings({ id, name, date, price }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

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
      if (!res.ok) return setMessage(data.error ?? "Could not save");
      setOpen(false);
      router.refresh();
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
        setOpen(true);
        return;
      }
      router.push("/admin"); // the popup stays (busy) until the page changes
      router.refresh();
    } catch {
      setMessage("Network problem. Please try again.");
      setDeleting(false);
      setConfirmOpen(false);
      setOpen(true);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMessage("");
          setOpen(true);
        }}
        className="rounded-lg border border-neutral-400/40 px-3 py-1.5 text-sm font-medium"
      >
        ✎ Edit event
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Edit event"
        dismissible={!saving}
      >
        <form onSubmit={save} className="mt-4 space-y-3">
          <label className="block space-y-1">
            <span className="text-sm font-medium">Event name</span>
            <input name="name" defaultValue={name} required className={input} />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Date</span>
            <input
              name="date"
              type="date"
              defaultValue={date}
              required
              className={input}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Price per photo</span>
            <input
              name="price"
              type="number"
              min="0"
              step="1"
              defaultValue={price}
              required
              className={input}
            />
          </label>
          {message && <p className="text-sm text-red-500">{message}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={saving}
              className="rounded-lg border border-neutral-400/40 px-4 py-2 text-sm font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>

        <div className="mt-6 border-t border-neutral-500/30 pt-4">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setConfirmOpen(true);
            }}
            className="text-sm font-medium text-red-500 hover:underline"
          >
            Delete this event...
          </button>
        </div>
      </Modal>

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
    </>
  );
}
