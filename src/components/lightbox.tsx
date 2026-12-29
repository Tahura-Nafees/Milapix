/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

export type LightboxPhoto = { id: string; url: string };

export default function Lightbox({
  photos,
  index,
  onChange,
  onClose,
  footer,
  keysDisabled = false,
}: {
  photos: LightboxPhoto[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
  footer?: React.ReactNode;
  keysDisabled?: boolean; // set while another popup is open on top
}) {
  const count = photos.length;
  const photo = photos[index];

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // stop the page behind from scrolling
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (keysDisabled) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && count > 1)
        onChange((index + 1) % count);
      else if (e.key === "ArrowLeft" && count > 1)
        onChange((index - 1 + count) % count);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, keysDisabled, onChange, onClose]);

  if (!photo) return null;

  const navBtn =
    "absolute top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-4 py-3 text-2xl text-white hover:bg-white/25";

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/90"
      onClick={onClose}
    >
      <div className="flex items-center justify-between p-4 text-white">
        <span className="text-sm opacity-80">
          {index + 1} / {count}
        </span>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="rounded-full bg-white/15 px-3 py-2 hover:bg-white/25"
        >
          ✕
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4">
        {count > 1 && (
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              onChange((index - 1 + count) % count);
            }}
            className={`${navBtn} left-3`}
          >
            ‹
          </button>
        )}
        <img
          src={photo.url}
          alt="Event photo"
          draggable={false}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full rounded-lg object-contain"
        />
        {count > 1 && (
          <button
            type="button"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              onChange((index + 1) % count);
            }}
            className={`${navBtn} right-3`}
          >
            ›
          </button>
        )}
      </div>

      {footer && (
        <div className="p-4 pt-0" onClick={(e) => e.stopPropagation()}>
          {footer}
        </div>
      )}
    </div>,
    document.body,
  );
}
