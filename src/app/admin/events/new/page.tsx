import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/server/admin-auth";
import NewEventForm from "@/components/new-event-form";
import PageLoading from "@/components/page-loading";

export const metadata = { title: "New event" };

export default function NewEventPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewEvent />
    </Suspense>
  );
}

async function NewEvent() {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <div className="max-w-md space-y-4">
      <Link href="/admin" className="text-sm underline opacity-70">
        ← All events
      </Link>
      <h1 className="text-2xl font-bold">Create event</h1>
      <NewEventForm />
    </div>
  );
}
