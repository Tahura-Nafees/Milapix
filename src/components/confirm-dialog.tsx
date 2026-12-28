"use client";

import Modal from "./modal";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} dismissible={!busy}>
      <div className="mt-2 text-sm opacity-80">{message}</div>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          data-autofocus
          onClick={onCancel}
          disabled={busy}
          className="rounded-lg border border-neutral-400/40 px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60 ${
            destructive ? "bg-red-600" : "bg-indigo-600"
          }`}
        >
          {busy && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}
          {busy ? "Working..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
