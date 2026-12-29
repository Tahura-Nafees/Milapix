"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
        active
          ? "bg-indigo-600/10 font-semibold text-indigo-600 dark:text-indigo-400"
          : "opacity-70 hover:opacity-100"
      }`}
    >
      {children}
    </Link>
  );
}
