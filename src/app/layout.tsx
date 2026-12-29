import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import NavLink from "@/components/nav-link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Milapix", template: "%s · Milapix" },
  description: "Find your event photos with a selfie",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <header className="border-b border-neutral-500/30">
          <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
            <Link href="/" className="text-xl font-bold">
              Milapix
            </Link>
            <Suspense
              fallback={
                <span className="px-3 py-1.5 text-sm opacity-70">
                  Photographers
                </span>
              }
            >
              <NavLink href="/admin">Photographers</NavLink>
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 lg:py-8">
          {children}
        </main>
        <footer className="border-t border-neutral-500/30 p-4 text-center text-xs opacity-60">
          Milapix demo · selfies are never stored · no real payments
        </footer>
      </body>
    </html>
  );
}
