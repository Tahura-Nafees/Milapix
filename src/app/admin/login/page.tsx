import { Suspense } from "react";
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
    <div className="mx-auto max-w-sm space-y-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">Photographer sign in</h1>
        <p className="text-sm opacity-70">
          Enter the admin password to manage your events.
        </p>
      </div>
      <AdminLoginForm />
    </div>
  );
}
