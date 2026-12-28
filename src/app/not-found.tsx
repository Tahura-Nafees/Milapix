import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md space-y-4 py-16 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="opacity-70">
        We couldn&apos;t find that page or event. Check the link, or ask the
        photographer to share it again.
      </p>
      <Link
        href="/"
        className="press inline-block rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white"
      >
        Go home
      </Link>
    </div>
  );
}
