// Orbit runs two ways: as a normal Next.js server, or as plain files on a static
// host such as GitHub Pages (npm run build:static). The static copy keeps
// everything that talks to Supabase from the browser. Anything that needs a
// secret (Spotify, Google Calendar, the assistant, sign-ups) is switched off.

export const STATIC_HOST = process.env.NEXT_PUBLIC_STATIC_HOST === "1";

/** Whether visitors are offered an account. The static copy is a preview only, unless it is
    built with NEXT_PUBLIC_ACCOUNTS=1 (do that once the database is running). */
export const ACCOUNTS = !STATIC_HOST || process.env.NEXT_PUBLIC_ACCOUNTS === "1";

/** Folder the site is served from, such as "/orbit". Empty on its own domain. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Path of a file in public/. Next adds the base path to links, but not to these. */
export const asset = (path: string) => `${BASE_PATH}${path}`;

/** Only follow a redirect target inside this app, never to another site. */
export function safeNext(next: string | null | undefined): string {
  return next && /^\/(?![/\\])/.test(next) ? next : "/today";
}
