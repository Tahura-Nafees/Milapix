"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function JoinForm() {
  const router = useRouter();
  const [value, setValue] = useState("");

  function go(e: React.FormEvent) {
    e.preventDefault();
    const text = value.trim();
    if (!text) return;
    const fromLink = text.match(/events\/([a-z0-9]+)/i);
    const code = (fromLink ? fromLink[1] : text).toLowerCase();
    router.push(`/events/${code}`);
  }

  return (
    <form onSubmit={go} className="flex gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Event code or link"
        className="min-w-0 flex-1 rounded-lg border border-neutral-400/40 bg-transparent px-3 py-2 outline-none focus:border-indigo-500"
      />
      <button className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white">
        Open
      </button>
    </form>
  );
}
