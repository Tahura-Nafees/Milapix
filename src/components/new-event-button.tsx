"use client";

import { useState } from "react";
import Modal from "./modal";
import NewEventForm from "./new-event-form";

export default function NewEventButton({
  className = "",
}: {
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        + New event
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Create event">
        <p className="mt-1 text-sm opacity-70">
          Add the details now, then upload photos on the next page.
        </p>
        <div className="mt-4">
          <NewEventForm onCancel={() => setOpen(false)} />
        </div>
      </Modal>
    </>
  );
}
