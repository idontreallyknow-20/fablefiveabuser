import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="eyebrow">Not found</p>
      <h1 className="display text-2xl font-light text-ink">Nothing on this street.</h1>
      <p className="max-w-sm text-sm text-ink-faint">
        This page does not exist, or it has moved.
      </p>
      <Link href="/today" className="mt-2 text-sm text-accent hover:underline">
        Back to Today
      </Link>
    </main>
  );
}
