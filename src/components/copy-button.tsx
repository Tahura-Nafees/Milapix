"use client";

import { useState } from "react";
import Modal from "./modal";

export default function CopyButton({
  path,
  label = "Copy link",
  className = "",
}: {
  path: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  async function copy() {
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      setFallbackUrl(url); // browser blocked copying: show the link to copy by hand
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`rounded-lg border border-neutral-400/40 px-3 py-1.5 text-sm font-medium ${className}`}
      >
        {copied ? "Copied ✓" : label}
      </button>

      <Modal
        open={fallbackUrl !== null}
        onClose={() => setFallbackUrl(null)}
        title="Copy this link"
      >
        <p className="mt-2 text-sm opacity-80">
          Your browser blocked automatic copying. Select the link below and copy
          it.
        </p>
        <input
          readOnly
          value={fallbackUrl ?? ""}
          onFocus={(e) => e.currentTarget.select()}
          data-autofocus
          className="mt-4 w-full rounded-lg border border-neutral-400/40 bg-transparent px-3 py-2 text-sm"
          aria-label="Link"
        />
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => setFallbackUrl(null)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
          >
            Done
          </button>
        </div>
      </Modal>
    </>
  );
}
