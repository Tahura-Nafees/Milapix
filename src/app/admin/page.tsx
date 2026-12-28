import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db";
import { isAdmin } from "@/server/admin-auth";
import CopyButton from "@/components/copy-button";
import LogoutButton from "@/components/logout-button";
import PageLoading from "@/components/page-loading";

export const metadata = { title: "Your events" };

export default function AdminPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading your events..." />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  if (!(await isAdmin())) redirect("/admin/login");

  const events = await prisma.event.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { photos: true, unlocks: true } } },
  });
  const totalPhotos = events.reduce((n, e) => n + e._count.photos, 0);
  const totalUnlocks = events.reduce((n, e) => n + e._count.unlocks, 0);

  const stats = [
    { label: "Events", value: events.length },
    { label: "Photos", value: totalPhotos },
    { label: "Unlocks", value: totalUnlocks },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Your events</h1>
        <div className="flex gap-2">
          <Link
            href="/admin/events/new"
            className="press rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
          >
            + New event
          </Link>
          <LogoutButton />
        </div>
      </div>

      <div className="grid max-w-md grid-cols-3 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-neutral-500/30 p-4 text-center"
          >
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs opacity-70">{s.label}</p>
          </div>
        ))}
      </div>

      {events.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-neutral-500/40 p-10 text-center">
          <p className="font-medium">No events yet</p>
          <p className="text-sm opacity-70">
            Create your first event to start uploading photos.
          </p>
          <Link
            href="/admin/events/new"
            className="press inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
          >
            + New event
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <div
              key={e.id}
              className="space-y-3 rounded-2xl border border-neutral-500/30 p-4"
            >
              <div>
                <h2 className="text-lg font-semibold">{e.name}</h2>
                <p className="text-sm opacity-70">
                  {e.date.toLocaleDateString("en-GB", {
                    dateStyle: "long",
                    timeZone: "UTC",
                  })}{" "}
                  · {e.price} per photo
                </p>
              </div>
              <p className="text-sm">
                {e._count.photos} photo{e._count.photos === 1 ? "" : "s"} ·{" "}
                {e._count.unlocks} unlock{e._count.unlocks === 1 ? "" : "s"}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/admin/events/${e.shareCode}`}
                  className="press rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white"
                >
                  Manage
                </Link>
                <Link
                  href={`/events/${e.shareCode}`}
                  target="_blank"
                  className="press rounded-lg border border-neutral-400/40 px-3 py-1.5 text-sm font-medium"
                >
                  Guest page
                </Link>
                <CopyButton path={`/events/${e.shareCode}`} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
