import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/server/admin-auth";
import AdminLoginForm from "@/components/admin-login-form";
import PageLoading from "@/components/page-loading";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Login />
    </Suspense>
  );
}

async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="flex min-h-[60dvh] items-center justify-center">
      <div className="w-full max-w-sm space-y-6 rounded-2xl border border-neutral-500/30 p-8 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold">Photographer sign in</h1>
          <p className="mt-1 text-sm opacity-70">
            Enter the admin password to manage your events and photos.
          </p>
        </div>
        <AdminLoginForm />
        <p className="text-center text-xs opacity-60">
          <Link href="/" className="underline">
            ← Back to Milapix
          </Link>
        </p>
      </div>
    </div>
  );
}
