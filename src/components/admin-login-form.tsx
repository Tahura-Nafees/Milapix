"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const input =
  "w-full rounded-lg border border-neutral-400/40 bg-transparent px-3 py-2.5 outline-none focus:border-indigo-500";

export default function AdminLoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const password = String(
      new FormData(e.currentTarget).get("password") ?? "",
    );

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not sign in");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network problem. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block space-y-1">
        <span className="text-sm font-medium">Password</span>
        <div className="relative">
          <input
            name="password"
            type={show ? "text" : "password"}
            placeholder="Enter admin password"
            autoComplete="current-password"
            required
            autoFocus
            className={`${input} pr-16`}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium opacity-70 hover:opacity-100"
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>
      </label>
      {error && (
        <p className="rounded-lg border border-red-500/40 px-3 py-2 text-sm text-red-500">
          {error}
        </p>
      )}
      <button
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 font-medium text-white disabled:opacity-60"
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        )}
        {loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
